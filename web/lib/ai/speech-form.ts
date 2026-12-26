// Turns a spoken description of a room into the same answers the form holds.
// Anything that can't be matched to a field is left null, so the person decides what to keep.

import { LIMITS, MOODS, ROOM_TYPES, STYLES } from "../room.ts";
import { readJson, type Checked } from "./reply.ts";

export type SpokenForm = {
  budgetUsd: number | null;
  roomType: string | null;
  style: string | null;
  mood: string | null;
  /** Whatever was said about changes that didn't match a field. */
  ideas: string;
};

export function spokenFormPrompt(transcript: string, problems: string[]): string {
  const fix = problems.length > 0 ? `\nYour last answer had these problems. Fix them: ${problems.join(" ")}` : "";
  return `A person described the room they want redesigned, out loud. Turn what they said into JSON for a form.
Reply with the JSON object only, no other text.

Keys:
- "budgetUsd": the budget in US dollars as a number (for example 15000 for "fifteen thousand"), or null if no budget was said.
- "roomType": one of ${ROOM_TYPES.join(", ")}, or null.
- "style": one of ${STYLES.join(", ")}, or null. "match my room" means keep the room's own style.
- "mood": one of ${MOODS.join(", ")}, or null.
- "ideas": anything else they said about what to change, in one short sentence, or "" if nothing.

Use null for anything not clearly said. Do not guess.

What they said: """${transcript}"""${fix}`;
}

export function parseSpokenForm(reply: string): Checked<SpokenForm> {
  const value = readJson(reply);
  if (!value) return { ok: false, problems: ["The reply was not a JSON object."] };

  const problems: string[] = [];
  const budgetUsd = amount(value.budgetUsd, problems);
  const roomType = pick(value.roomType, ROOM_TYPES, "roomType", problems);
  const style = pick(value.style, STYLES, "style", problems);
  const mood = pick(value.mood, MOODS, "mood", problems);
  const ideas = typeof value.ideas === "string" ? value.ideas.trim().slice(0, LIMITS.ideas) : "";
  if (value.ideas !== undefined && value.ideas !== null && typeof value.ideas !== "string") problems.push("ideas must be text.");

  if (problems.length > 0) return { ok: false, problems };
  return { ok: true, value: { budgetUsd, roomType, style, mood, ideas } };
}

function amount(value: unknown, problems: string[]): number | null {
  if (value === null || value === undefined) return null;
  if (typeof value === "number" && value >= 0 && value <= 1_000_000) return value;
  problems.push("budgetUsd must be a number from 0 to 1000000, or null.");
  return null;
}

function pick(value: unknown, allowed: readonly string[], field: string, problems: string[]): string | null {
  if (value === null || value === undefined || value === "") return null;
  if (typeof value === "string" && allowed.includes(value)) return value;
  problems.push(`${field} must be one of ${allowed.join(", ")}, or null.`);
  return null;
}
