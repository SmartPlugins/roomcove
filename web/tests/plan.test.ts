import assert from "node:assert/strict";
import { test } from "node:test";
import type { DesignItem, DesignOption, RoomBrief } from "../lib/ai/types.ts";
import { applyChoice, correctBrief } from "../lib/design.ts";
import { changesStructure, findTooWide, optionLimits, planOption, totalCents, trimToLimit } from "../lib/plan.ts";

const item = (title: string, cost_usd: number, more: Partial<DesignItem> = {}): DesignItem => ({
  title, cost_usd, reason: "r", look: "l", position: null, replaces: null, wall: null, width_in: null, why: "suggested", product: null, ...more,
});
const brief: RoomBrief = {
  version: 1,
  room: { type: "living room", fixed: ["door"], items: [{ id: "item-1", name: "grey sofa", must_stay: true }, { id: "item-2", name: "old chair", must_stay: false }], look: { colours: [], materials: [], light: "" } },
  walls: [{ name: "Wall A", length_in: 100 }],
  ceiling_in: null,
  goals: { style: "modern", mood: null, ideas: "cosier", avoid: [] },
  budget_usd: 500,
  assumptions: [],
};
const full = (items: DesignItem[], moves: DesignOption["moves"] = []): DesignOption => ({ id: "full", summary: "s", moves, items });
const titles = (items: { title: string }[]) => items.map(({ title }) => title);

test("limits are a third, two thirds and all of the budget, and never round up", () => {
  assert.deepEqual(optionLimits(100), { quick: 3333, balanced: 6666, full: 10000 });
  assert.deepEqual(optionLimits(2000), { quick: 66666, balanced: 133333, full: 200000 });
  assert.deepEqual(optionLimits(19.99), { quick: 666, balanced: 1332, full: 1999 });
});

test("totals are exact in cents", () => {
  assert.equal(totalCents([item("a", 0.1), item("b", 0.2)]), 30);
  assert.equal(totalCents(Array.from({ length: 3 }, () => item("a", 33.33))), 9999);
  assert.equal(totalCents([]), 0);
});

test("the lowest-ranked paid items go first, and free ones stay", () => {
  const { items, notes } = trimToLimit([item("rug", 60), item("lamp", 30), item("chair", 50), item("tidy", 0)], 6000);
  assert.deepEqual(titles(items), ["rug", "tidy"]);
  assert.deepEqual(notes, ["We left out “lamp” and “chair” to stay within $60."]);
  assert.deepEqual(trimToLimit([item("rug", 60)], 6000), { items: [item("rug", 60)], notes: [] });
  assert.deepEqual(trimToLimit([item("rug", 60)], 0).items, []);
});

test("an item that must stay is never replaced, and others can be", () => {
  const { items, notes } = planOption(full([item("New sofa", 100, { replaces: "item-1" }), item("New chair", 50, { replaces: "item-2" })]), brief, new Map());
  assert.deepEqual(titles(items), ["New chair"]);
  assert.deepEqual(notes, ["We kept this: grey sofa."]);
  assert.equal(items[0].rank, 1);
});

test("an item as wide as its wall fits; a wider one is swapped or left out", () => {
  const exact = item("exact", 1, { wall: "Wall A", width_in: 100 });
  const wide = item("wide", 1, { wall: "Wall A", width_in: 100.5 });
  const unknown = item("unknown", 1, { wall: "Wall Z", width_in: 900 });
  assert.deepEqual(findTooWide([exact, wide, unknown], brief).map(({ item }) => item.title), ["wide"]);

  const swapped = planOption(full([wide]), brief, new Map([[wide, item("narrow", 1, { width_in: 80 })]]));
  assert.deepEqual(titles(swapped.items), ["narrow"]);
  assert.equal(swapped.items[0].wall, "Wall A");
  assert.deepEqual(swapped.notes, ["We chose “narrow” instead of “wide” to fit Wall A."]);

  const swappedThenDropped = planOption(full([wide]), brief, new Map([[wide, item("narrow", 900, { width_in: 80 })]]));
  assert.deepEqual(swappedThenDropped.notes, ["We left out “narrow” to stay within $500."]);

  for (const bad of [null, item("still wide", 1, { width_in: 120 }), item("no width", 1)]) {
    const dropped = planOption(full([wide]), brief, new Map([[wide, bad]]));
    assert.deepEqual(dropped.items, []);
    assert.deepEqual(dropped.notes, ["We left out “wide” because it is wider than Wall A."]);
  }
});

test("walls, windows and doors are not changed, and decor on them is fine", () => {
  for (const text of ["Remove the wall", "knock down that brick wall please", "move the window", "Add a skylight", "take out the door", "widening the doorway"]) assert.ok(changesStructure(text), text);
  for (const text of ["Remove the wall art", "add wall shelves", "new window blinds", "Paint the walls", "move the lamp to the wall", "remove wallpaper", "add a door mat"]) assert.ok(!changesStructure(text), text);
});

test("notes follow the order of the rules", () => {
  const wide = item("wide", 1, { wall: "Wall A", width_in: 200 });
  const option = planOption(
    full([item("rug", 400), item("Remove the wall", 90), item("New sofa", 100, { replaces: "item-1" }), wide, item("lamp", 200)], [{ item_id: "item-1", to: "x", reason: "y" }]),
    { ...brief, goals: { ...brief.goals, ideas: "remove the wall" } },
    new Map(),
  );
  assert.deepEqual(titles(option.items), ["rug"]);
  assert.deepEqual(option.notes, [
    "We keep walls, windows and doors where they are, so we changed the layout instead.",
    "We kept this: grey sofa.",
    "We left out “wide” because it is wider than Wall A.",
    "We left out “lamp” to stay within $500.",
  ]);
});

test("only a real choice with at least one change is accepted", () => {
  const options = [planOption(full([item("rug", 5), item("lamp", 6)]), brief, new Map())];
  assert.deepEqual(titles(applyChoice(options, { optionId: "full", kept: [2, 99] })!.option.items), ["lamp"]);
  for (const bad of [null, {}, { optionId: "full", kept: [] }, { optionId: "quick", kept: [1] }, { optionId: "x", kept: [1] }]) assert.equal(applyChoice(options, bad), null);
});

test("corrections change the brief, but never the budget or sizes", () => {
  const input = { type: "bedroom", fixed: ["arch", " "], items: [{ name: "bed", must_stay: true }], colours: [], materials: ["pine"], light: "", style: "boho", mood: "", ideas: "calm", avoid: [], budget_usd: 1, walls: [] };
  const result = correctBrief(brief, input);
  assert.ok(result.ok);
  assert.deepEqual([result.brief.budget_usd, result.brief.walls, result.brief.room.fixed, result.brief.room.items[0].id], [500, brief.walls, ["arch"], "item-1"]);
  const bad = correctBrief(brief, { ...input, type: "castle", items: [{ name: "" }], fixed: "arch" });
  assert.ok(!bad.ok);
  assert.deepEqual(Object.keys(bad.errors).sort(), ["fixed", "items", "type"]);
});
