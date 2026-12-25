// The room form's answers: their shape, their limits and the checks on them.
// The browser and the server both use validateAnswers.

import type { Design } from "./design.ts";

export const ROOM_TYPES = ["living room", "bedroom", "kitchen", "dining room", "home office", "other"];
export const STYLES = ["match my room", "scandinavian", "modern", "boho", "minimal", "traditional", "surprise me"];
export const MOODS = ["warm", "cool", "bright", "cosy", "calm"];
export const DEFAULT_STYLE = STYLES[0];

export type Units = "ft" | "m";
export type Wall = { name: string; length: number | null };

export type Answers = {
  budgetUsd: number;
  roomType: string | null;
  style: string;
  mood: string | null;
  ideas: string;
  mustStay: string[];
  units: Units;
  walls: Wall[];
  ceilingHeight: number | null;
};

export type Photo = { width: number; height: number };

export type Room = {
  id: string;
  createdAt: string;
  updatedAt: string;
  answers: Answers;
  photo: Photo;
  /** Goes up by one with each save, so work based on an older version is noticed. */
  revision: number;
  /** The brief, options and redesign. Removed when the answers or the photo change. */
  design?: Design;
};

export const LIMITS = {
  budgetUsd: 1_000_000,
  ideas: 2000,
  mustStayItems: 20,
  mustStayLength: 80,
  walls: 12,
  wallName: 40,
  wallLength: { ft: 200, m: 60 },
  ceilingHeight: { ft: 50, m: 15 },
};

/** Messages by field name, such as "budgetUsd" or "walls.0.length". */
export type FieldErrors = Record<string, string>;
export type Validation = { ok: true; answers: Answers } | { ok: false; errors: FieldErrors };

const unitName = { ft: "feet", m: "metres" };

export function validateAnswers(input: unknown): Validation {
  const errors: FieldErrors = {};
  const data = isRecord(input) ? input : {};

  const choice = (field: string, options: string[]) => {
    const value = data[field];
    if (value === null || value === undefined || value === "") return null;
    if (typeof value === "string" && options.includes(value)) return value;
    errors[field] = "Choose one of the options.";
    return null;
  };

  const size = (field: string, value: unknown, max: number, units: Units) => {
    if (value === null || value === undefined) return null;
    if (isPositive(value) && value <= max) return value;
    errors[field] = `Enter a number above 0, up to ${max} ${unitName[units]}.`;
    return null;
  };

  const { budgetUsd } = data;
  if (!isPositive(budgetUsd)) errors.budgetUsd = "Enter a budget above $0.";
  else if (budgetUsd > LIMITS.budgetUsd) errors.budgetUsd = `Enter a budget up to $${LIMITS.budgetUsd.toLocaleString("en-US")}.`;

  const roomType = choice("roomType", ROOM_TYPES);
  const style = choice("style", STYLES) ?? DEFAULT_STYLE;
  const mood = choice("mood", MOODS);

  const ideas = text(data.ideas ?? "");
  if (ideas === null || ideas.length > LIMITS.ideas) errors.ideas = `Keep this under ${LIMITS.ideas} characters.`;

  const mustStay = (Array.isArray(data.mustStay) ? data.mustStay : [data.mustStay ?? ""]).map(text).filter((item) => item !== "");
  if (mustStay.length > LIMITS.mustStayItems) errors.mustStay = `List up to ${LIMITS.mustStayItems} things.`;
  else if (mustStay.some((item) => item === null || item.length > LIMITS.mustStayLength)) {
    errors.mustStay = `Keep each one under ${LIMITS.mustStayLength} characters.`;
  }

  const units: Units = data.units === "m" ? "m" : "ft";
  if (data.units !== undefined && data.units !== units) errors.units = "Choose feet or metres.";

  const rawWalls = data.walls ?? [];
  const walls: Wall[] = [];
  if (!Array.isArray(rawWalls) || rawWalls.length > LIMITS.walls) errors.walls = `Add up to ${LIMITS.walls} walls.`;
  else {
    rawWalls.forEach((rawWall: unknown, index) => {
      const wall = isRecord(rawWall) ? rawWall : {};
      const name = text(wall.name);
      if (!name || name.length > LIMITS.wallName) errors[`walls.${index}.name`] = `Give this wall a name of up to ${LIMITS.wallName} characters.`;
      walls.push({ name: name ?? "", length: size(`walls.${index}.length`, wall.length, LIMITS.wallLength[units], units) });
    });
  }
  const ceilingHeight = size("ceilingHeight", data.ceilingHeight, LIMITS.ceilingHeight[units], units);

  if (Object.keys(errors).length > 0) return { ok: false, errors };
  return {
    ok: true,
    answers: { budgetUsd: budgetUsd as number, roomType, style, mood, ideas: ideas!, mustStay: mustStay as string[], units, walls, ceilingHeight },
  };
}

/** Room IDs are 128 random bits written as 32 hex characters. */
export function isRoomId(value: string) {
  return /^[0-9a-f]{32}$/.test(value);
}

export function label(option: string) {
  return option.charAt(0).toUpperCase() + option.slice(1);
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isPositive(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value > 0;
}

function text(value: unknown) {
  return typeof value === "string" ? value.trim() : null;
}
