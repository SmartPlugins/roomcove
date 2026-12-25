import assert from "node:assert/strict";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { after, before, mock, test } from "node:test";
import sharp from "sharp";
import { createSampleProviders, sampleModeIsOn } from "../lib/ai/sample.ts";
import { AiError } from "../lib/ai/types.ts";
import { toCents } from "../lib/money.ts";
import { optionLimits, totalCents } from "../lib/plan.ts";
import { validateAnswers, type Room } from "../lib/room.ts";
import type { PaidStep } from "../lib/settings.ts";
import { makeBrief, makeOptions, makeRedesign, type StepContext } from "../lib/steps.ts";
import { createDiskStore, type RoomStore } from "../lib/storage.ts";
import { createDiskUsage } from "../lib/usage.ts";

let root: string;
let store: RoomStore;
let photo: { bytes: Uint8Array; width: number; height: number };
let files = 0;

before(async () => {
  mock.method(console, "error", () => {});
  root = await mkdtemp(path.join(tmpdir(), "roomcove-steps-"));
  store = createDiskStore(root);
  photo = { bytes: await sharp({ create: { width: 160, height: 120, channels: 3, background: "#ccc" } }).jpeg().toBuffer(), width: 160, height: 120 };
});
after(() => rm(root, { recursive: true, force: true }));

const limits = (perVisitor: number, wholeApp: number): Record<PaidStep, { perVisitor: number; wholeApp: number }> => ({ image: { perVisitor, wholeApp }, text: { perVisitor, wholeApp } });

function setUp(ai = {}, max = limits(50, 50), now?: () => number): StepContext & { file: string } {
  const file = path.join(root, `usage-${(files += 1)}.json`);
  return { store, file, usage: createDiskUsage(file, max, now), ai: { sample: true, ...createSampleProviders(0), ...ai }, visitorId: "v1" };
}

async function newRoom(budgetUsd: number) {
  const result = validateAnswers({ budgetUsd, mustStay: ["blue piano"], walls: [{ name: "Wall A", length: 10 }] });
  assert.ok(result.ok);
  return store.create(result.answers, photo);
}

const reload = async ({ id }: Room) => (await store.get(id))!;
const message = async (response: Response) => ((await response.json()) as { errors: Record<string, string> }).errors.form;
/** The visitor's corrections when nothing is corrected. */
const unchanged = ({ design }: Room) => {
  const { room, goals } = design!.brief;
  return { type: room.type, fixed: room.fixed, items: room.items, ...room.look, ...goals };
};

async function roomWithOptions(budgetUsd: number, context: StepContext) {
  const room = await newRoom(budgetUsd);
  assert.equal((await makeBrief(room, context)).status, 200);
  const withBrief = await reload(room);
  assert.equal((await makeOptions(withBrief, unchanged(withBrief), context)).status, 200);
  return reload(room);
}

for (const budget of [100, 2000]) {
  test(`the whole flow works at $${budget}, within every limit`, async () => {
    const context = setUp();
    const room = await roomWithOptions(budget, context);
    const { brief, options } = room.design!;
    assert.ok(brief.room.items.some(({ name, must_stay }) => name === "blue piano" && must_stay));
    assert.equal(options!.length, 3);
    for (const { id, items, limit_usd } of options!) {
      assert.ok(items.length > 0);
      assert.ok(totalCents(items) <= optionLimits(budget)[id]);
      assert.equal(toCents(limit_usd), optionLimits(budget)[id]);
      assert.ok(items.every(({ width_in }) => width_in === null || width_in <= 120));
    }

    const response = await makeRedesign(room, { optionId: "full", kept: [1] }, context);
    assert.equal(response.status, 200);
    const { redesign, sample } = (await reload(room)).design!;
    assert.equal(sample, true);
    assert.deepEqual([redesign!.optionId, redesign!.kept, redesign!.model], ["full", [1], "sample"]);
    assert.doesNotMatch(redesign!.instruction, /\$|budget/i);
    const { width, height } = await sharp((await store.getRedesign(room.id))!).metadata();
    assert.deepEqual([width, height], [160, 120]);
  });
}

test("a double click makes one paid call", async () => {
  const editor = createSampleProviders(30).editor;
  let calls = 0;
  const context = setUp({ editor: { model: "m", edit: (request: Parameters<typeof editor.edit>[0]) => ((calls += 1), editor.edit(request)) } });
  const room = await roomWithOptions(500, context);
  const choice = { optionId: "quick", kept: [1] };
  const statuses = (await Promise.all([1, 2, 3].map(() => makeRedesign(room, choice, context)))).map(({ status }) => status);
  assert.deepEqual(statuses.sort(), [200, 409, 409]);
  assert.equal(calls, 1);
});

test("a failed call gives the try back, never shows sample results, and keeps the room", async () => {
  for (const [reason, expected] of [["blocked", /different photo/], ["slow", /longer than usual/], ["failed", /didn't use up a try/]] as const) {
    const context = setUp({ sample: false });
    const room = await roomWithOptions(500, context);
    const failing = { ...context, ai: { ...context.ai, editor: { model: "m", edit: async () => Promise.reject(new AiError("secret detail", reason)) } } };
    const response = await makeRedesign(room, { optionId: "quick", kept: [1] }, failing);
    assert.equal(response.status, 502);
    const text = await message(response);
    assert.match(text, expected);
    assert.doesNotMatch(text, /secret/);
    const { counts, running } = JSON.parse(await readFile(context.file, "utf8"));
    assert.deepEqual([counts["image:v1"], counts["image:app"], running], [0, 0, {}]);
    const kept = await reload(room);
    assert.equal(kept.design!.options!.length, 3);
    assert.equal(kept.design!.redesign, undefined);
  }
});

test("daily limits stop a visitor, then the whole app, and reset at midnight UTC", async () => {
  let time = Date.UTC(2026, 0, 1, 23, 0);
  const file = path.join(root, "limits.json");
  const usage = createDiskUsage(file, limits(2, 3), () => time);
  const use = async (room: string, visitor: string, succeeded = true) => {
    const started = await usage.start(room, visitor, "image");
    if (started.ok) await started.finish(succeeded);
    return started.ok || started.reason;
  };
  assert.equal(await use("a", "v1", false), true);
  assert.deepEqual([await use("a", "v1"), await use("a", "v1"), await use("a", "v1")], [true, true, "visitor"]);
  assert.deepEqual([await use("b", "v2"), await use("b", "v2")], [true, "app"]);
  time += 2 * 3_600_000;
  assert.equal(await use("a", "v1"), true);
});

test("a try that fails after midnight is not taken off the new day", async () => {
  let time = Date.UTC(2026, 0, 1, 23, 59);
  const file = path.join(root, "midnight.json");
  const usage = createDiskUsage(file, limits(5, 5), () => time);
  const started = await usage.start("a", "v1", "image");
  time += 120_000;
  assert.ok(started.ok);
  await started.finish(false);
  assert.deepEqual(JSON.parse(await readFile(file, "utf8")).counts, {});
});

test("a room cut off by a restart is free again after 15 minutes", async () => {
  let time = 1_000_000_000_000;
  const usage = createDiskUsage(path.join(root, "stuck.json"), limits(5, 5), () => time);
  assert.ok((await usage.start("a", "v1", "text")).ok);
  assert.deepEqual(await usage.start("a", "v2", "text"), { ok: false, reason: "busy" });
  time += 15 * 60_000;
  assert.ok((await usage.start("a", "v1", "text")).ok);
});

test("limit messages say what happened", async () => {
  const context = setUp({}, limits(0, 5));
  const response = await makeBrief(await newRoom(500), context);
  assert.equal(response.status, 429);
  assert.match(await message(response), /come back tomorrow/);
});

test("corrections clear old options, survive a failure, and repeats cost nothing", async () => {
  const context = setUp();
  const room = await roomWithOptions(500, context);
  const usedBefore = await readFile(context.file, "utf8");
  await makeBrief(room, context);
  await makeOptions(room, unchanged(room), context);
  assert.equal(await readFile(context.file, "utf8"), usedBefore);

  const failing = { ...context, ai: { ...context.ai, writer: { ...context.ai.writer, write: async () => Promise.reject(new AiError("x")) } } };
  assert.equal((await makeOptions(room, { ...unchanged(room), ideas: "more plants" }, failing)).status, 502);
  const { design } = await reload(room);
  assert.equal(design!.brief.goals.ideas, "more plants");
  assert.equal(design!.options, undefined);
});

test("a room changed during a call keeps the change", async () => {
  const context = setUp();
  const room = await roomWithOptions(500, context);
  const { edit } = context.ai.editor;
  const editor = { model: "m", edit: async (request: Parameters<typeof edit>[0]) => (await store.update(room.id, { ...room.answers, budgetUsd: 900 }), edit(request)) };
  assert.equal((await makeRedesign(room, { optionId: "quick", kept: [1] }, { ...context, ai: { ...context.ai, editor } })).status, 409);
  const saved = await reload(room);
  assert.equal(saved.answers.budgetUsd, 900);
  assert.equal(saved.design, undefined);
  assert.equal(await store.getRedesign(room.id), null);
});

test("sample and real results are never mixed", async () => {
  const context = setUp();
  const room = await roomWithOptions(500, context);
  const real = { ...context, ai: { ...context.ai, sample: false } };
  assert.equal((await makeRedesign(room, { optionId: "quick", kept: [1] }, real)).status, 409);
  assert.equal((await makeOptions(room, unchanged(room), real)).status, 409);
});

test("sample mode needs an explicit setting and refuses production", () => {
  assert.equal(sampleModeIsOn({}), false);
  assert.equal(sampleModeIsOn({ ROOMCOVE_SAMPLE_AI: "" }), false);
  assert.equal(sampleModeIsOn({ ROOMCOVE_SAMPLE_AI: "on", NODE_ENV: "development" }), true);
  assert.throws(() => sampleModeIsOn({ ROOMCOVE_SAMPLE_AI: "on", NODE_ENV: "production" }), /can't be used in production/);
});
