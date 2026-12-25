import assert from "node:assert/strict";
import { test } from "node:test";
import { buildEditInstruction } from "../lib/ai/instruction.ts";
import type { RoomBrief, RoomOption } from "../lib/ai/types.ts";

const brief: RoomBrief = {
  version: 1,
  room: {
    type: "living room",
    fixed: ["window on the left wall", "the white door on the right"],
    items: [
      { id: "item-1", name: "grey three-seat sofa", must_stay: true },
      { id: "item-2", name: "My oak table", must_stay: true },
      { id: "item-3", name: "blue armchair", must_stay: false },
    ],
    look: { colours: ["white walls"], materials: ["oak floor"], light: "daylight from the left" },
  },
  walls: [{ name: "Wall A", length_in: 144 }],
  ceiling_in: 96,
  goals: { style: "match my room", mood: "warm", ideas: "cosier, call me on 555-0100", avoid: [] },
  budget_usd: 517,
  assumptions: [],
};

const option: RoomOption = {
  moves: [{ item_id: "item-1", to: "against the long back wall, facing the camera" }],
  items: [
    { title: "Flat-weave wool rug", cost_usd: 183, look: "warm sand (#D9C4A3), slightly wider than the sofa", position: "under the front legs of the sofa" },
    { title: "Walls repainted", cost_usd: 41, look: "soft cream (#F3EDE4)", position: null },
  ],
};

test("a new wall finish keeps the walls in place, and furniture alone keeps their look", () => {
  assert.match(buildEditInstruction(brief, option), /Keep in exactly the same position, size and shape as in image 1: the walls, .*Only the surfaces named below get a new finish\./);
  const furniture = buildEditInstruction(brief, { ...option, items: option.items.slice(0, 1) });
  assert.match(furniture, /Keep exactly as in image 1: the walls, /);
  assert.doesNotMatch(furniture, /new finish/);
});

test("the instruction follows the design brief", () => {
  assert.equal(
    buildEditInstruction(brief, option),
    `Edit image 1, a photo of a real living room. The result is a photo of the same room, taken from the same spot with the same lens, framing and daylight.

Keep in exactly the same position, size and shape as in image 1: the walls, ceiling, floor area, the window on the left wall, the white door on the right, the shape and colour of the grey three-seat sofa and the oak table. Only the surfaces named below get a new finish.

Make these changes:
1. The grey three-seat sofa: now stands against the long back wall, facing the camera.
2. Flat-weave wool rug: warm sand (#D9C4A3), slightly wider than the sofa, placed under the front legs of the sofa.
3. Walls repainted: soft cream (#F3EDE4).

Overall feel: warm, in the room's current style. New pieces match the room's existing white walls and oak floor.

Apart from the changes above, everything looks the same as in image 1. The ceiling keeps its finish, visible wires and pipes stay, and the room has the same number of switches, sockets, lights, doors and drawers. New furniture has the stated size, colour and position, is realistic in size, rests on the floor, and has shadows that match the daylight from the left.`,
  );
});

test("prices, the budget and the visitor's own words are never included", () => {
  const priced: RoomOption = {
    moves: [{ item_id: "item-1", to: "by the window for $25" }],
    items: [
      { title: "Floor lamp ($60)", cost_usd: 60, look: "brass, about 60 dollars, 150 cm tall", position: "right of the sofa, US$1,299.99" },
      { title: "Ottoman", cost_usd: 110, look: "terracotta, costs 110 USD", position: "on the rug" },
    ],
  };
  for (const text of [buildEditInstruction(brief, option), buildEditInstruction(brief, priced)]) {
    assert.doesNotMatch(text, /[$€£]|dollar|usd|budget|517|183|\b41\b|1,299|\b60\b|\b110\b|555|cosier/i);
  }
  assert.match(buildEditInstruction(brief, priced), /Floor lamp: brass, 150 cm tall, placed right of the sofa\./);
});

test("lines with nothing in them are left out", () => {
  const plain: RoomBrief = {
    ...brief,
    room: { type: "other", fixed: [], items: [], look: { colours: [], materials: [], light: "" } },
    goals: { ...brief.goals, style: "surprise me", mood: null },
  };
  const text = buildEditInstruction(plain, { moves: [], items: option.items.slice(0, 1) });
  assert.doesNotMatch(text, /Overall feel|undefined|null|\n\n\n/);
  assert.match(text, /a photo of a real room\./);
  assert.match(text, /Keep exactly as in image 1: the walls, ceiling and floor area\./);
  assert.match(text, /match the light in image 1\.$/);
});

test("an option with no changes is refused, so no paid image is made", () => {
  assert.throws(() => buildEditInstruction(brief, { moves: [{ item_id: "unknown", to: "anywhere" }], items: [] }), /no changes/);
});
