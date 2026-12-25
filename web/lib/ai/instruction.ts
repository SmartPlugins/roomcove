// Writes the instruction for the image model, following docs/features/design-brief.md.
// It says what should be there, and never includes prices or the budget.

import type { OptionItem, RoomBrief, RoomOption } from "./types.ts";

/** `option` holds only the items the visitor kept ticked. */
export function buildEditInstruction(brief: RoomBrief, option: RoomOption): string {
  const { room, goals } = brief;
  const names = new Map(room.items.map(({ id, name }) => [id, withThe(name)]));
  const moves = option.moves.filter(({ item_id }) => names.has(item_id));
  const isMoved = (id: string) => moves.some(({ item_id }) => item_id === id);

  const changes = [...moves.map(({ item_id, to }) => `${capitalise(names.get(item_id)!)}: now stands ${clean(to)}.`), ...option.items.map((item) => describeItem(item, names))];
  if (changes.length === 0) throw new Error("There are no changes to draw.");

  // An item without a position changes a surface: the wall stays in place, but no longer looks the same.
  const newFinish = option.items.some(({ position }) => !position);
  const kept = [
    "the walls",
    "ceiling",
    "floor area",
    ...room.fixed.map(withThe),
    ...room.items.filter(({ must_stay }) => must_stay).map(({ id, name }) => (isMoved(id) ? `the shape and colour of ${withThe(name)}` : withThe(name))),
  ];

  const existing = [...room.look.colours, ...room.look.materials].map(clean).filter(Boolean);
  const feel = [goals.mood, describeStyle(goals.style)].filter(Boolean).join(", ");
  const overall = [feel && `Overall feel: ${feel}.`, existing.length > 0 && `New pieces match the room's existing ${joinWords(existing)}.`].filter(Boolean).join(" ");
  const light = clean(room.look.light);

  return [
    `Edit image 1, a photo of a real ${room.type === "other" ? "room" : room.type}. The result is a photo of the same room, taken from the same spot with the same lens, framing and daylight.`,
    newFinish
      ? `Keep in exactly the same position, size and shape as in image 1: ${joinWords(kept)}. Only the surfaces named below get a new finish.`
      : `Keep exactly as in image 1: ${joinWords(kept)}.`,
    ["Make these changes:", ...changes.map((change, index) => `${index + 1}. ${change}`)].join("\n"),
    overall,
    `Apart from the changes above, everything looks the same as in image 1. The ceiling keeps its finish, visible wires and pipes stay, and the room has the same number of switches, sockets, lights, doors and drawers. New furniture has the stated size, colour and position, is realistic in size, rests on the floor, and has shadows that match ${light ? withThe(light) : "the light in image 1"}.`,
  ]
    .filter(Boolean)
    .join("\n\n");
}

function describeItem({ title, look, position, replaces }: OptionItem, names: Map<string, string>) {
  const replaced = replaces && names.get(replaces);
  const details = [clean(look), position && `placed ${clean(position)}`, replaced && `in place of ${replaced}`].filter(Boolean).join(", ");
  return `${capitalise(clean(title))}${details && `: ${details}`}.`;
}

function describeStyle(style: string) {
  if (style === "match my room") return "in the room's current style";
  if (style === "surprise me") return "";
  return `in a ${style} style`;
}

const AMOUNT = String.raw`\d[\d,]*(?:\.\d+)?`;
const PRICE = new RegExp(String.raw`\(?(?:\b(?:for|at|about|around|under|costs?|costing)\s+)*(?:(?:US)?[$€£]\s*${AMOUNT}|${AMOUNT}\s*(?:US dollars|dollars|USD|bucks))\)?`, "gi");

/** One line of text, without prices or a full stop at the end. */
function clean(text: string) {
  return text
    .replace(PRICE, " ")
    .replace(/\s+/g, " ")
    .replace(/\s*([,.;:])(?:\s*[,.;:])+/g, "$1")
    .replace(/\s+([,.;:])/g, "$1")
    .replace(/[\s,.;:]+$/, "")
    .trim();
}

function withThe(text: string) {
  return `the ${clean(text).replace(/^(the|an?|my|our)\s+/i, "")}`;
}

function capitalise(text: string) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function joinWords(words: string[]) {
  return words.length < 2 ? words.join("") : `${words.slice(0, -1).join(", ")} and ${words.at(-1)}`;
}
