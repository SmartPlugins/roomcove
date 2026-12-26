import "server-only";

import path from "node:path";
import { cookies } from "next/headers";
import { randomBytes } from "node:crypto";
import { createN8nEditor, n8nSettings } from "./ai/n8n.ts";
import { createN8nBriefReader, n8nBriefSettings } from "./ai/n8n-brief.ts";
import { createN8nAsker, createN8nWriter, n8nAskSettings } from "./ai/n8n-ask.ts";
import { createSampleProviders, sampleModeIsOn } from "./ai/sample.ts";
import { failure } from "./room-request.ts";
import type { Room } from "./room.ts";
import type { Providers, StepContext } from "./steps.ts";
import { dataFolder, getStore } from "./storage.ts";
import { createDiskUsage } from "./usage.ts";

const VISITOR_COOKIE = "roomcove_visitor";
const COOKIE_DAYS = 30;

export const sampleMode = () => sampleModeIsOn({ ROOMCOVE_SAMPLE_AI: process.env.ROOMCOVE_SAMPLE_AI, NODE_ENV: process.env.NODE_ENV });

/** Finds the room and everything a step needs, or answers with a message for the visitor. */
export async function handleStep(params: Promise<{ id: string }>, step: (room: Room, context: StepContext) => Promise<Response>): Promise<Response> {
  const { id } = await params;
  const store = getStore();
  const room = await store.get(id);
  if (!room) return failure(404, { form: "We couldn't find this room." });

  const ai = getProviders();
  if (!ai) return failure(503, { form: "Redesigns aren't switched on yet. Your room is saved, so come back soon." });
  // Trying sample results doesn't use up the day's real ones.
  const usage = createDiskUsage(path.join(dataFolder(), ai.sample ? "usage-sample.json" : "usage.json"));
  return step(room, { store, usage, ai, visitorId: await visitorId() });
}

/** Null when a webhook is missing. It never falls back to sample results. Every AI step goes through n8n. */
function getProviders(): Providers | null {
  if (sampleMode()) return { sample: true, ...createSampleProviders() };
  const brief = n8nBriefSettings(process.env);
  const ask = n8nAskSettings(process.env);
  const image = n8nSettings(process.env);
  if (!brief || !ask || !image) return null;
  return {
    sample: false,
    reader: createN8nBriefReader(brief),
    writer: createN8nWriter(createN8nAsker(ask)),
    editor: createN8nEditor(image),
  };
}
/** A random number kept in a cookie, used only to count the day's redesigns. */
async function visitorId() {
  const jar = await cookies();
  const saved = jar.get(VISITOR_COOKIE)?.value;
  const id = saved && /^[0-9a-f]{32}$/.test(saved) ? saved : randomBytes(16).toString("hex");
  jar.set(VISITOR_COOKIE, id, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", maxAge: COOKIE_DAYS * 86_400, path: "/" });
  return id;
}
