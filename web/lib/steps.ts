// The three AI steps after the form: brief, options and redesign.
// Each saves its result with the room, or answers with a message for the visitor.

import { buildEditInstruction } from "./ai/instruction.ts";
import { AiError, type AiErrorReason, type DesignOption, type ImageEditor, type OptionWriter, type RoomBrief, type RoomReader } from "./ai/types.ts";
import { applyChoice, correctBrief, type Design } from "./design.ts";
import { findTooWide, keepMustStay, planOption, type PlannedOption, type Replacements } from "./plan.ts";
import { failure } from "./room-request.ts";
import { isRecord, type Room } from "./room.ts";
import { DAILY_LIMITS, type PaidStep } from "./settings.ts";
import type { RoomStore } from "./storage.ts";
import type { Refusal, Usage } from "./usage.ts";

export type Providers = { sample: boolean; reader: RoomReader; writer: OptionWriter; editor: ImageEditor };
export type StepContext = { store: RoomStore; usage: Usage; ai: Providers; visitorId: string };

const FAILED: Record<AiErrorReason, string> = {
  not_room: "This doesn't look like the inside of a room. Try a photo of an indoor room, with its walls and floor in view.",
  blocked: "The AI service wouldn't work with this photo or request. Try a different photo, or change your ideas.",
  slow: "This is taking longer than usual, so we stopped. Your answers are saved. Try again in a few minutes.",
  failed: "Something went wrong on our side. Your answers are saved, and this didn't use up a try. Try again.",
};
const CHANGED = "Your room changed while we were working. Reload the page and try again.";

const done = () => Response.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });

export async function makeBrief(room: Room, context: StepContext): Promise<Response> {
  const { ai, store } = context;
  if (room.design?.sample === ai.sample) return done();
  return paidStep(room, "text", context, async () => {
    const brief = await ai.reader.read(await photoOf(room, store), room.answers);
    return store.saveDesign(room.id, room.revision, { sample: ai.sample, brief });
  });
}

/** Saves the visitor's corrections first, so they are kept even if the AI fails. */
export async function makeOptions(room: Room, input: unknown, context: StepContext): Promise<Response> {
  const { ai, store } = context;
  const design = currentDesign(room, ai);
  if (design instanceof Response) return design;

  const corrected = correctBrief(design.brief, input);
  if (!corrected.ok) return failure(422, corrected.errors);
  const { brief } = corrected;
  let saved = room;
  if (JSON.stringify(brief) !== JSON.stringify(design.brief)) {
    const next = await store.saveDesign(room.id, room.revision, { sample: design.sample, brief });
    if (!next) return failure(409, { form: CHANGED });
    saved = next;
  } else if (design.options) return done();

  return paidStep(saved, "text", context, async () => {
    const drafts = await ai.writer.write(await photoOf(saved, store), brief);
    const options = await planOptions(drafts, brief, ai.writer);
    if (options.length === 0) throw new AiError("No option had any changes left after the checks.");
    return store.saveDesign(saved.id, saved.revision, { sample: design.sample, brief, options });
  });
}

export async function makeRedesign(room: Room, input: unknown, context: StepContext): Promise<Response> {
  const { ai, store } = context;
  const design = currentDesign(room, ai);
  if (design instanceof Response) return design;
  const chosen = applyChoice(design.options, input);
  if (!chosen) return failure(422, { form: "Keep at least one change ticked." });

  return paidStep(room, "image", context, async () => {
    const instruction = buildEditInstruction(design.brief, chosen.option);
    const photo = await photoOf(room, store);
    const started = Date.now();
    const { bytes, model, seed, costUsd } = await ai.editor.edit({ photo, ...room.photo, instruction, brief: design.brief, seed: Math.floor(Math.random() * 2 ** 31) });
    const seconds = Math.round((Date.now() - started) / 100) / 10;
    const redesign = { ...chosen.choice, model, seed, instruction, costUsd, seconds, createdAt: new Date().toISOString() };
    return store.saveDesign(room.id, room.revision, { ...design, redesign }, bytes);
  });
}

async function planOptions(drafts: DesignOption[], brief: RoomBrief, writer: OptionWriter): Promise<PlannedOption[]> {
  const tooWide = drafts.flatMap(({ items }) => findTooWide(keepMustStay(items, brief).items, brief));
  let narrower: Awaited<ReturnType<OptionWriter["findNarrower"]>> = [];
  if (tooWide.length > 0) {
    try {
      narrower = await writer.findNarrower(brief, tooWide);
    } catch (error) {
      // The options are still good without these items, so they are left out with a note.
      if (!(error instanceof AiError)) throw error;
      console.error(`Finding narrower items failed: ${error.message}`);
    }
  }
  const replacements: Replacements = new Map(tooWide.map(({ item }, index) => [item, narrower[index] ?? null]));
  return drafts.map((draft) => planOption(draft, brief, replacements)).filter(({ items, moves }) => items.length + moves.length > 0);
}

/** Counts the step, runs it once, and gives the count back if it fails. */
async function paidStep(room: Room, step: PaidStep, { usage, visitorId }: StepContext, work: () => Promise<Room | null>): Promise<Response> {
  const started = await usage.start(room.id, visitorId, step);
  if (!started.ok) return failure(started.reason === "busy" ? 409 : 429, { form: refusalMessage(started.reason, step) });

  let succeeded = false;
  try {
    const saved = await work();
    succeeded = true;
    return saved ? done() : failure(409, { form: CHANGED });
  } catch (error) {
    console.error(`The ${step} step failed: ${error instanceof Error ? error.message : "unknown error"}`);
    return failure(502, { form: FAILED[error instanceof AiError ? error.reason : "failed"] });
  } finally {
    await started.finish(succeeded);
  }
}

function refusalMessage(reason: Refusal, step: PaidStep) {
  if (reason === "busy") return "We're already working on this room. Wait a minute, then reload the page.";
  const things = step === "image" ? "redesigns" : "room briefs and options";
  if (reason === "app") return `RoomCove has made all the ${things} it can today. Your room is saved, so come back tomorrow.`;
  return `You've used today's ${DAILY_LIMITS[step].perVisitor} ${things}. Your room is saved, so come back tomorrow.`;
}

/** Sample and real results are never mixed. */
function currentDesign({ design }: Room, ai: Providers): Design | Response {
  if (!design) return failure(409, { form: "Make your room brief first." });
  if (design.sample !== ai.sample) return failure(409, { form: "Sample mode has changed since this room's brief was made. Go back to your room and make a new brief." });
  return design;
}

async function photoOf({ id }: Room, store: RoomStore) {
  const photo = await store.getPhoto(id);
  if (!photo) throw new Error("The room has no photo.");
  return photo;
}

/** Reads the JSON sent with a step. Anything else counts as empty, and fails the checks. */
export async function readJsonBody(request: Request): Promise<unknown> {
  const MAX_BODY = 100_000;
  if (Number(request.headers.get("content-length") ?? 0) > MAX_BODY) return null;
  const body: unknown = await request.json().catch(() => null);
  return isRecord(body) ? body : null;
}
