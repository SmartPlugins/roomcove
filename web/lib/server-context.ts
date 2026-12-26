import "server-only";

import path from "node:path";
import { cookies } from "next/headers";
import { randomBytes } from "node:crypto";
import { createBflEditor } from "./ai/bfl.ts";
import { bflKey, oneMinKey } from "./ai/keys.ts";
import { createN8nEditor, n8nSettings } from "./ai/n8n.ts";
import { createN8nBriefReader, n8nBriefSettings } from "./ai/n8n-brief.ts";
import { createOneMinEditor, createOneMinWriter } from "./ai/one-min.ts";
import { createSampleProviders, sampleModeIsOn } from "./ai/sample.ts";
import { failure } from "./room-request.ts";
import type { Room } from "./room.ts";
import { IMAGE_MODEL } from "./settings.ts";
import type { ImageEditor } from "./ai/types.ts";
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

/** Null when a key is missing. It never falls back to sample results. */
function getProviders(): Providers | null {
  if (sampleMode()) return { sample: true, ...createSampleProviders() };
  const oneMin = oneMinKey();
  if (!oneMin) return null;
  // The brief comes from the n8n brief workflow, which holds the brief rules. Without its address, redesigns stay off.
  const brief = n8nBriefSettings(process.env);
  if (!brief) return null;
  const n8n = n8nSettings(process.env);
  // When an n8n webhook is set, the image step goes through it. The options still use 1min.AI.
  const editor = n8n ? createN8nEditor(n8n) : imageEditor(oneMin);
  if (!editor) return null;
  return { sample: false, reader: createN8nBriefReader(brief), writer: createOneMinWriter(oneMin), editor };
}

function imageEditor(oneMin: string): ImageEditor | null {
  if (IMAGE_MODEL.provider === "bfl") {
    const key = bflKey();
    return key ? createBflEditor(key, IMAGE_MODEL.model) : null;
  }
  return createOneMinEditor(oneMin, IMAGE_MODEL.model);
}

/** A random number kept in a cookie, used only to count the day's redesigns. */
async function visitorId() {
  const jar = await cookies();
  const saved = jar.get(VISITOR_COOKIE)?.value;
  const id = saved && /^[0-9a-f]{32}$/.test(saved) ? saved : randomBytes(16).toString("hex");
  jar.set(VISITOR_COOKIE, id, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", maxAge: COOKIE_DAYS * 86_400, path: "/" });
  return id;
}
