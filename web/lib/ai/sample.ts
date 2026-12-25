// Made-up results for trying the app without keys. No AI is used.
// They are only ever chosen with ROOMCOVE_SAMPLE_AI=on, never because a real call failed.

import { parseBrief } from "./brief.ts";
import type { DesignItem, DesignOption, ImageEditor, OptionWriter, RoomBrief, RoomReader } from "./types.ts";

const PAUSE_MS = 800;

/** Refuses to run in production, so a visitor can never be shown made-up results. */
export function sampleModeIsOn(env: { ROOMCOVE_SAMPLE_AI?: string; NODE_ENV?: string }) {
  if (env.ROOMCOVE_SAMPLE_AI !== "on") return false;
  if (env.NODE_ENV === "production") throw new Error("ROOMCOVE_SAMPLE_AI is on, but sample results can't be used in production. Remove that setting.");
  return true;
}

export function createSampleProviders(pauseMs = PAUSE_MS): { reader: RoomReader; writer: OptionWriter; editor: ImageEditor } {
  const pause = () => new Promise((resolve) => setTimeout(resolve, pauseMs));

  return {
    reader: {
      async read(_photo, answers) {
        await pause();
        const result = parseBrief(JSON.stringify(DESCRIPTION), answers);
        if (!result.ok) throw new Error(result.problems.join(" "));
        return result.value;
      },
    },
    writer: {
      async write(_photo, brief) {
        await pause();
        return sampleOptions(brief);
      },
      async findNarrower(_brief, items) {
        return items.map(({ item, wall }) => ({ ...item, title: `Narrower ${item.title.toLowerCase().replace(/^wide /, "")}`, width_in: Math.floor(wall.length_in * 0.8) }));
      },
    },
    editor: {
      model: "sample",
      async edit({ photo, width, height, seed }) {
        await pause();
        return { bytes: await markPhoto(photo, width, height), model: "sample", seed, costUsd: 0 };
      },
    },
  };
}

const DESCRIPTION = {
  type: "living room",
  fixed: ["window on the left wall", "door on the right"],
  items: [
    { name: "grey three-seat sofa", must_stay: null },
    { name: "oak coffee table", must_stay: null },
  ],
  look: { colours: ["white walls", "grey"], materials: ["oak floor"], light: "daylight from the left" },
  avoid: [],
  assumptions: ["The floor is oak."],
};

/** Prices suit budgets from about $100 to $2,000, and the last items go over on purpose. */
function sampleOptions({ room, walls }: RoomBrief): DesignOption[] {
  const [first] = room.items;
  const wall = walls[0]?.name ?? null;
  const item = (title: string, cost_usd: number, reason: string, look: string, position: string | null, more: Partial<DesignItem> = {}): DesignItem => ({
    title, cost_usd, reason, look, position, replaces: null, wall: null, width_in: null, why: "suggested", product: null, ...more,
  });
  const moves = first ? [{ item_id: first.id, to: "against the back wall, facing the camera", reason: "Opens up the middle of the room." }] : [];

  return [
    {
      id: "quick",
      summary: "Warmer textiles and softer light",
      moves: [],
      items: [
        item("Two cushions", 18, "Adds warmth where you sit.", "terracotta fabric (#C9735A), as tall as the sofa arms", "on the main seat"),
        item("Small plant", 14, "Brings some life to a bare corner.", "green leaves in a cream pot (#F3EDE4), knee height", "in an empty corner"),
        item("Table lamp", 59, "Softens the evening light.", "cream shade on a brass base, forearm height", "on the coffee table"),
        item("Wool throw", 75, "Makes the seat more inviting.", "warm sand (#D9C4A3), as long as the seat", "over the arm of the main seat"),
        item("Linen curtains", 160, "Frames the window.", "off-white linen (#F6F1E8), floor length", "either side of the window"),
      ],
    },
    {
      id: "balanced",
      summary: "A better layout with a warm rug",
      moves,
      items: [
        item("Floor lamp", 62, "Lights the darkest corner.", "slim brass with a cream shade, shoulder height", "to the right of the sofa"),
        item("Flat-weave rug", 240, "Ties the seating together.", "warm sand wool (#D9C4A3), slightly wider than the sofa", "under the front legs of the sofa"),
        item("Side table", 130, "Gives you somewhere to put a cup.", "light oak, as tall as the sofa arm", "beside the main seat"),
        item("Storage bench", 380, "Hides everyday clutter.", "oak with a cream seat, knee height", "against the wall", { wall, width_in: wall === null ? null : 60 }),
        item("Framed prints", 210, "Fills the empty wall.", "muted teal shapes (#3A6F79) in thin oak frames", "above the main seat"),
      ],
    },
    {
      id: "full",
      summary: "The complete look, with storage",
      moves,
      items: [
        item("Flat-weave rug", 95, "Ties the seating together.", "warm sand (#D9C4A3), slightly wider than the sofa", "under the front legs of the sofa"),
        item("Wide bookcase", 620, "Adds the storage the room lacks.", "light oak, a little lower than the window top", "against the wall", { wall, width_in: wall === null ? null : 240 }),
        item("Reading chair", 540, "Makes a quiet corner.", "teal fabric (#3A6F79), as tall as the sofa back", "beside the window"),
        item("Two floor lamps", 220, "Spreads the light evenly.", "slim brass with cream shades, shoulder height", "either side of the sofa"),
        item("Linen curtains", 290, "Softens the daylight.", "off-white linen (#F6F1E8), floor length", "either side of the window"),
        item("New sofa", 900, "Suits the new layout.", "cream fabric (#EFE6D8), the same size as the old one", "against the back wall", { replaces: first?.id ?? null }),
      ],
    },
  ];
}

/** The visitor's own photo in warmer colours, with a label across it. */
async function markPhoto(photo: Uint8Array, width: number, height: number) {
  const { default: sharp } = await import("sharp");
  const size = Math.round(width / 22);
  const label = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><rect y="${height - size * 3}" width="100%" height="${size * 3}" fill="#1F2A33" fill-opacity=".8"/><text x="50%" y="${height - size * 1.15}" text-anchor="middle" font-family="Arial, sans-serif" font-size="${size}" fill="#fff">Sample result, no AI used</text></svg>`;
  return new Uint8Array(await sharp(photo).modulate({ brightness: 1.08, saturation: 1.3 }).tint("#F0B48C").composite([{ input: Buffer.from(label) }]).jpeg({ quality: 88 }).toBuffer());
}
