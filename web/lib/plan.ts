// The rules that turn drafted options into options we can show.
// They run in the order set in docs/features/design-brief.md, "Which part wins".

import type { DesignItem, DesignOption, OptionId, RoomBrief, TooWide } from "./ai/types.ts";
import { formatCents, toCents } from "./money.ts";

export type PlannedItem = DesignItem & { rank: number };
export type PlannedOption = Omit<DesignOption, "items"> & { items: PlannedItem[]; notes: string[]; limit_usd: number };

/** Replacements for items that were too wide. Null means nothing narrower was found. */
export type Replacements = Map<DesignItem, DesignItem | null>;

type Step = { items: DesignItem[]; notes: string[] };

/** Limits in cents: a third, two thirds and all of the budget, rounded down. */
export function optionLimits(budgetUsd: number): Record<OptionId, number> {
  const budget = toCents(budgetUsd);
  return { quick: Math.floor(budget / 3), balanced: Math.floor((budget * 2) / 3), full: budget };
}

export function totalCents(items: { cost_usd: number }[]) {
  return items.reduce((total, { cost_usd }) => total + toCents(cost_usd), 0);
}

export function planOption(draft: DesignOption, brief: RoomBrief, replacements: Replacements): PlannedOption {
  const limit = optionLimits(brief.budget_usd)[draft.id];
  const structure = keepStructure(draft, brief);
  const mustStay = keepMustStay(structure.items, brief);
  const fitted = fitToWalls(mustStay.items, brief, replacements);
  const affordable = trimToLimit(fitted.items, limit);
  // A swap isn't worth mentioning when the new item was then left out for its price.
  const swaps = [...fitted.swaps].filter(([item]) => affordable.items.includes(item)).map(([, note]) => note);
  return {
    id: draft.id,
    summary: draft.summary,
    moves: draft.moves,
    items: affordable.items.map((item, index) => ({ ...item, rank: index + 1 })),
    notes: [...structure.notes, ...mustStay.notes, ...swaps, ...fitted.notes, ...affordable.notes],
    limit_usd: limit / 100,
  };
}

/** 1. Walls, windows, doors and the ceiling stay, even if the visitor asked for something else. */
export function keepStructure({ items, moves }: Pick<DesignOption, "items" | "moves">, { goals }: Pick<RoomBrief, "goals">): Step {
  const kept = items.filter(({ title }) => !changesStructure(title));
  const wished = changesStructure(goals.ideas) || kept.length < items.length;
  const note = `We keep walls, windows and doors where they are${moves.length > 0 ? ", so we changed the layout instead" : ""}.`;
  return { items: kept, notes: wished ? [note] : [] };
}

/** 2. An item that must stay is never replaced. */
export function keepMustStay(items: DesignItem[], { room }: Pick<RoomBrief, "room">): Step {
  const protectedNames = new Map(room.items.filter(({ must_stay }) => must_stay).map(({ id, name }) => [id, name]));
  const replaced = items.filter(({ replaces }) => replaces && protectedNames.has(replaces));
  const names = new Set(replaced.map(({ replaces }) => protectedNames.get(replaces!)!));
  return { items: items.filter((item) => !replaced.includes(item)), notes: [...names].map((name) => `We kept this: ${name}.`) };
}

/** Items wider than their wall. A wall without a known size can't be checked. */
export function findTooWide(items: DesignItem[], { walls }: Pick<RoomBrief, "walls">): TooWide[] {
  return items.flatMap((item) => {
    const wall = walls.find(({ name }) => name === item.wall);
    return wall && item.width_in !== null && item.width_in > wall.length_in ? [{ item, wall }] : [];
  });
}

/** 3. New furniture fits its wall. A replacement is used only if it passes the same checks. */
export function fitToWalls(items: DesignItem[], brief: Pick<RoomBrief, "room" | "walls">, replacements: Replacements): Step & { swaps: Map<DesignItem, string> } {
  const notes: string[] = [];
  const swaps = new Map<DesignItem, string>();
  const tooWide = new Map(findTooWide(items, brief).map(({ item, wall }) => [item, wall]));
  const fitted = items.flatMap((item) => {
    const wall = tooWide.get(item);
    if (!wall) return [item];
    // The replacement stands against the same wall, whatever the AI says.
    const narrower = replacements.get(item);
    const replacement = narrower && { ...narrower, wall: wall.name, replaces: item.replaces };
    if (replacement && replacement.width_in !== null && replacement.width_in <= wall.length_in && !changesStructure(replacement.title)) {
      swaps.set(replacement, `We chose “${replacement.title}” instead of “${item.title}” to fit ${wall.name}.`);
      return [replacement];
    }
    notes.push(`We left out “${item.title}” because it is wider than ${wall.name}.`);
    return [];
  });
  return { items: fitted, notes, swaps };
}

/** 4. Drops the lowest-ranked items that cost something until the total fits. Free changes stay. */
export function trimToLimit(items: DesignItem[], limitCents: number): Step {
  const kept = [...items];
  const dropped: string[] = [];
  while (totalCents(kept) > limitCents) {
    const last = kept.findLastIndex(({ cost_usd }) => toCents(cost_usd) > 0);
    dropped.unshift(...kept.splice(last, 1).map(({ title }) => `“${title}”`));
  }
  const names = new Intl.ListFormat("en-US").format(dropped);
  return { items: kept, notes: dropped.length > 0 ? [`We left out ${names} to stay within ${formatCents(limitCents)}.`] : [] };
}

const ARTICLE = String.raw`(?:(?:the|a|an|that|this|my|our|one|both|all)\s+)?`;
const STRUCTURE = String.raw`(?:walls?|windows?|doors?|doorways?|ceilings?|skylights?)`;
// "Remove the wall" changes the structure; "remove the wall art" does not.
const NOT_DECOR = String.raw`\b(?![\s-]+(?:art|shel\w+|lamps?|lights?|clocks?|paper|hangings?|units?|mirrors?|stickers?|decor|colou?rs?|paint|curtains?|blinds?|treatments?|seats?|box\w*|mats?|handles?|knobs?|frames?|trim|cabinets?|fans?))`;
const REMOVES = String.raw`(?:remov(?:e|ing)|knock(?:ing)?\s+(?:down|out|through)|demolish(?:ing)?|tak(?:e|ing)\s+(?:down|out)|get(?:ting)?\s+rid\s+of|mov(?:e|ing)|relocat(?:e|ing)|widen(?:ing)?|enlarg(?:e|ing)|block(?:ing)?\s+up|brick(?:ing)?\s+up|add(?:ing)?|install(?:ing)?|replac(?:e|ing))`;
const CHANGES_STRUCTURE = new RegExp(String.raw`\b${REMOVES}\s+${ARTICLE}(?:\w+\s+)?${STRUCTURE}${NOT_DECOR}`, "i");

export function changesStructure(text: string) {
  return CHANGES_STRUCTURE.test(text);
}
