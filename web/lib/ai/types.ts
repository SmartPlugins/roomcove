// The AI jobs in RoomCove. Each sits behind an interface, so a provider can
// be swapped without changing the rest of the app.

import type { Answers } from "../room.ts";

/** One JSON object that every later step reads. See docs/features/phase-0.md, feature 3. */
export type RoomBrief = {
  version: 1;
  room: {
    type: string;
    fixed: string[];
    items: { id: string; name: string; must_stay: boolean }[];
    look: { colours: string[]; materials: string[]; light: string };
  };
  walls: { name: string; length_in: number }[];
  ceiling_in: number | null;
  goals: { style: string; mood: string | null; ideas: string; avoid: string[] };
  budget_usd: number;
  assumptions: string[];
};

/** What the image instruction needs to know about the chosen changes. */
export type RoomOption = {
  /** `to` describes a place that can be seen in the photo, such as "against the back wall". */
  moves: { item_id: string; to: string }[];
  items: OptionItem[];
};

export type OptionItem = {
  title: string;
  cost_usd: number;
  /** Material, colour with hex code, and size compared with something in the photo. */
  look: string;
  /** Where it goes, as seen in the photo. Null for a change to a surface. */
  position: string | null;
  /** The id of the item in the room that this one takes the place of. */
  replaces?: string | null;
};

export const OPTION_IDS = ["quick", "balanced", "full"] as const;
export type OptionId = (typeof OPTION_IDS)[number];

/** One costed way to improve the room. See docs/features/phase-0.md, feature 4. */
export type DesignOption = {
  id: OptionId;
  summary: string;
  moves: { item_id: string; to: string; reason: string }[];
  /** Best first. */
  items: DesignItem[];
};

export type DesignItem = OptionItem & {
  reason: string;
  replaces: string | null;
  /** How much wall it takes up. Both are null when it doesn't stand against a wall. */
  width_in: number | null;
  wall: string | null;
  why: "asked" | "suggested";
  /** A real shop item, from Phase 1. */
  product: null;
};

/** An item that is wider than its wall. */
export type TooWide = { item: DesignItem; wall: { name: string; length_in: number } };

export interface RoomReader {
  read(photo: Uint8Array, answers: Answers): Promise<RoomBrief>;
}

export interface OptionWriter {
  /** Drafts the three options. Code then checks them against the budget and the room. */
  write(photo: Uint8Array, brief: RoomBrief): Promise<DesignOption[]>;
  /** Makes one attempt to find narrower items. Returns one entry for each, null when there is none. */
  findNarrower(brief: RoomBrief, items: TooWide[]): Promise<(DesignItem | null)[]>;
}

export type EditRequest = {
  /** Always the original photo, never an earlier redesign. */
  photo: Uint8Array;
  width: number;
  height: number;
  instruction: string;
  seed: number;
  /** The room brief, for workflows that build their own prompt. Editors that don't need it ignore it. */
  brief?: RoomBrief;
};

export type EditedImage = {
  bytes: Uint8Array;
  model: string;
  /** Null when the model does not take a seed. */
  seed: number | null;
  /** Null when the provider does not report what the edit cost. */
  costUsd: number | null;
};

export interface ImageEditor {
  readonly model: string;
  edit(request: EditRequest): Promise<EditedImage>;
}

export type AiErrorReason = "blocked" | "slow" | "failed" | "not_room";

/** A failed AI call. The message is for the server log, and never contains keys or photo addresses. */
export class AiError extends Error {
  readonly reason: AiErrorReason;

  constructor(message: string, reason: AiErrorReason = "failed") {
    super(message);
    this.reason = reason;
  }
}
