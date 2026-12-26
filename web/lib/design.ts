// What RoomCove makes for a room after the form, and the visitor's corrections to it.

import { OPTION_IDS, type OptionId, type RoomBrief } from "./ai/types.ts";
import type { PlannedOption } from "./plan.ts";
import { isRecord, LIMITS, MOODS, ROOM_TYPES, STYLES, type FieldErrors } from "./room.ts";

export type Design = {
  /** True when the results are made up, because sample mode was on. */
  sample: boolean;
  brief: RoomBrief;
  options?: PlannedOption[];
  redesign?: Redesign;
};

export type Choice = { optionId: OptionId; /** Ranks of the items the visitor kept ticked. */ kept: number[] };

/** Saved with each image, so a result can be traced and compared. seconds is missing on results saved before it was recorded. */
export type Redesign = Choice & { model: string; seed: number | null; instruction: string; costUsd: number | null; seconds?: number; createdAt: string };

export const OPTION_NAMES: Record<OptionId, string> = { quick: "Quick refresh", balanced: "Balanced", full: "Full budget" };

/** The chosen option with only the ticked items, or null when the choice can't be used. */
export function applyChoice(options: PlannedOption[] | undefined, choice: unknown): { choice: Choice; option: PlannedOption } | null {
  if (!isRecord(choice) || !Array.isArray(choice.kept)) return null;
  const { optionId, kept } = choice;
  const option = OPTION_IDS.some((id) => id === optionId) && options?.find(({ id }) => id === optionId);
  if (!option) return null;
  const items = option.items.filter(({ rank }) => kept.includes(rank));
  if (items.length === 0 && option.moves.length === 0) return null;
  return { choice: { optionId: option.id, kept: items.map(({ rank }) => rank) }, option: { ...option, items } };
}

const MAX_LINES = 30;
const MAX_LINE = 200;

/** Applies the visitor's corrections. The budget, sizes and assumptions can't be changed here. */
export function correctBrief(current: RoomBrief, input: unknown): { ok: true; brief: RoomBrief } | { ok: false; errors: FieldErrors } {
  const errors: FieldErrors = {};
  const data = isRecord(input) ? input : {};

  const lines = (field: string) => {
    const value = data[field];
    const list = Array.isArray(value) ? value.map((line) => (typeof line === "string" ? line.trim() : null)).filter((line) => line !== "") : [null];
    if (list.length > MAX_LINES || list.some((line) => line === null || line.length > MAX_LINE)) errors[field] = `List up to ${MAX_LINES}, each under ${MAX_LINE} characters.`;
    return list as string[];
  };
  const choice = (field: string, options: string[]) => {
    if (!options.includes(data[field] as string)) errors[field] = "Choose one of the options.";
    return data[field] as string;
  };
  const sentence = (field: string, max: number) => {
    const value = data[field];
    if (typeof value === "string" && value.length <= max) return value.trim();
    errors[field] = `Keep this under ${max} characters.`;
    return "";
  };

  const rawItems = Array.isArray(data.items) ? data.items.filter(isRecord) : [];
  const names = rawItems.map(({ name }) => (typeof name === "string" ? name.trim() : ""));
  if (names.length > MAX_LINES || names.some((name) => !name || name.length > MAX_LINE)) errors.items = `Name each item, up to ${MAX_LINES} of them.`;

  const brief: RoomBrief = {
    ...current,
    room: {
      type: choice("type", ROOM_TYPES),
      fixed: lines("fixed"),
      items: rawItems.map(({ must_stay }, index) => ({ id: `item-${index + 1}`, name: names[index], must_stay: must_stay === true })),
      look: { colours: lines("colours"), materials: lines("materials"), light: sentence("light", MAX_LINE) },
    },
    goals: {
      style: choice("style", STYLES),
      mood: data.mood ? choice("mood", MOODS) : null,
      ideas: sentence("ideas", LIMITS.ideas),
      avoid: lines("avoid"),
    },
  };
  return Object.keys(errors).length > 0 ? { ok: false, errors } : { ok: true, brief };
}
