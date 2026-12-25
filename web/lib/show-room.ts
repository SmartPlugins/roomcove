// The rooms in the Show Room. To add one, add an entry here and make its
// images with `npm run show-room-image` (see README.md).

export type ShowRoomResult = {
  /** The AI model that made the image, as visitors should read it. */
  model: string;
  alt: string;
  /** What really changed and stayed, written after looking at the image. */
  changed: string[];
  stayed: string[];
  /** Anything that moved or went wrong. Visitors see this. */
  issues: string[];
  /** The day someone checked the image against docs/features/design-brief.md, such as "2026-12-25". */
  checkedOn: string;
};

export type ShowRoomExample = {
  /** Its page address, and the start of its image names: kitchen-before.webp and kitchen-after.webp. */
  id: string;
  title: string;
  /**
   * Off: seen only in development, with its images in .data/show-room.
   * On: public, with its images in public/show-room. Turn on only for photos we may publish.
   */
  published: boolean;
  width: number;
  height: number;
  alt: string;
  /** The request in one short line, for the gallery. */
  summary: string;
  /** The full request in plain words. */
  words: string;
  budgetUsd?: number;
  /** Exactly the text that was sent to the AI to make the result. */
  instruction: string;
  /** Only for a real image made by AI from this instruction, once checked. Never a sample. */
  result: ShowRoomResult;
};

export const SHOW_ROOM: ShowRoomExample[] = [
  {
    id: "kitchen",
    title: "Teal kitchen",
    summary: "Finish the walls, and add teal cabinets and a pale stone worktop.",
    published: false,
    width: 1280,
    height: 960,
    alt: "Kitchen with bare plaster walls, open cabinet frames and a metal duct hanging from the ceiling",
    words: "Finish this kitchen. Paint the walls a warm white, and add teal cabinet doors, a pale stone worktop with a sink, and a hood over the duct.",
    instruction: `Edit image 1, a photo of a real kitchen. The result is a photo of the same room, taken from the same spot with the same lens, framing and daylight.

Keep in exactly the same position, size and shape as in image 1: the walls, ceiling, floor area, the wide grey-framed window in the back wall, the open doorway to the hall in the left wall, the L-shaped run of base cabinets along the back and right walls, with the same number and width of openings and the worktop height and the sink cut-out below the window. Only the surfaces named below get a new finish.

Make these changes:
1. The bare plaster walls: finished smooth and painted warm white (#F3EDE4), with every wall, corner and opening on the same line as before and plain white covers on the open sockets.
2. Cabinet doors: flat fronts in muted teal (#3A6F79) with slim brass handles, one for each existing opening, placed on the existing base cabinet frames.
3. Worktop: pale stone (#E4DDD2), the same shape and height as the existing one, with a sink and brass tap, placed on top of the existing base cabinets, with the sink in the cut-out below the window.
4. Cooker hood: plain white, about as wide as two cabinet doors, placed on the right wall where the metal duct comes down, covering the duct.

Overall feel: warm, in the room's current style. New pieces match the room's existing grey window frame and pale concrete floor.

Everything not listed looks the same as in image 1. New furniture is realistic in size, rests on the floor, and has shadows that match the daylight from the back window.`,
    result: {
      model: "Nano Banana 3",
      alt: "The same kitchen with warm white walls, teal cabinets, a pale stone worktop with a brass tap, and a white hood",
      changed: [
        "Walls finished smooth and painted warm white",
        "Teal doors with brass handles on the cabinets",
        "A pale stone worktop with a sink and brass tap",
        "A white cooker hood in place of the duct",
      ],
      stayed: [
        "The window and the doorway",
        "The cabinet layout",
        "The concrete floor",
      ],
      issues: [
        "It added a light switch by the doorway and a stack of drawers",
        "It painted the ceiling and removed the loose ceiling wires",
      ],
      checkedOn: "2026-12-25",
    },
  },
  {
    id: "living-room",
    title: "Warm living room",
    summary: "Finish the walls, and add a cream sofa and a round oak table.",
    published: false,
    width: 1280,
    height: 853,
    alt: "Living room with rough plaster walls, built-in shelves and floor-to-ceiling windows",
    words: "Make this a warm living room. Finish the rough walls, then add a cream sofa, a sand-coloured rug and a round wooden coffee table.",
    instruction: `Edit image 1, a photo of a real living room. The result is a photo of the same room, taken from the same spot with the same lens, framing and daylight.

Keep in exactly the same position, size and shape as in image 1: the walls, ceiling, floor area, the black-framed floor-to-ceiling windows on the left wall, the built-in niche with its four shelves at the left of the back wall and the concrete ceiling. Only the surfaces named below get a new finish.

Make these changes:
1. The rough plaster on the back wall and inside the shelf niche: finished smooth and painted warm white (#F3EDE4), with every wall, corner and shelf on the same line as before.
2. Three-seat sofa: cream fabric (#EFE6D8), about two thirds as wide as the wall to the right of the shelf niche, placed against the back wall, to the right of the shelf niche, leaving the shelves clear.
3. Flat-weave wool rug: warm sand (#D9C4A3), slightly wider than the sofa, placed under the front legs of the sofa.
4. Round coffee table: light oak (#C8A67E), knee height, placed on the rug, in front of the sofa.

Overall feel: warm, in the room's current style. New pieces match the room's existing black window frames and pale concrete floor.

Everything not listed looks the same as in image 1. New furniture is realistic in size, rests on the floor, and has shadows that match the sunlight from the left.`,
    result: {
      model: "Nano Banana 3",
      alt: "The same living room with smooth white walls, a three-seat sofa, a woven rug and a round oak coffee table",
      changed: [
        "Walls and shelf niche finished smooth and painted warm white",
        "A three-seat sofa",
        "A sand-coloured woven rug",
        "A round oak coffee table",
      ],
      stayed: [
        "The tall windows",
        "The built-in shelves",
        "The concrete ceiling and floor",
      ],
      issues: [
        "The sofa is wider than we asked for, and more beige than cream",
      ],
      checkedOn: "2026-12-25",
    },
  },
  {
    id: "bedroom",
    title: "Calm bedroom",
    summary: "Add an oak bed, a bedside table and a terracotta rug.",
    published: false,
    width: 1254,
    height: 1254,
    alt: "Empty bedroom with beige walls, a white built-in wardrobe, two tall windows and an oak floor",
    words: "Turn this empty room into a calm bedroom with an oak bed, a bedside table and a terracotta rug. Keep the wardrobe easy to open.",
    instruction: `Edit image 1, a photo of a real bedroom. The result is a photo of the same room, taken from the same spot with the same lens, framing and daylight.

Keep exactly as in image 1: the walls, ceiling, floor area, the white built-in wardrobe in the back left corner, the two tall white-framed windows on the back wall, the white skirting boards, the wall sockets and the round ceiling light.

Make these changes:
1. Double bed: oak frame and headboard (#C8A67E) with white and oatmeal bedding, headboard about a third as tall as the wardrobe, placed with its headboard against the long left wall, leaving clear space to open the wardrobe doors.
2. Bedside table: light oak (#C8A67E), level with the top of the mattress, placed beside the bed, against the left wall, on the side nearer the wardrobe.
3. Flat-weave wool rug: soft terracotta (#C9735A), wider than the bed, placed under the lower half of the bed.

Overall feel: calm, in the room's current style. New pieces match the room's existing beige and white walls and light oak floor.

Everything not listed looks the same as in image 1. New furniture is realistic in size, rests on the floor, and has shadows that match the daylight from the windows on the right.`,
    result: {
      model: "Nano Banana 3",
      alt: "The same bedroom with an oak bed, a bedside table and a terracotta rug",
      changed: [
        "An oak double bed with white and oatmeal bedding",
        "An oak bedside table",
        "A terracotta woven rug",
      ],
      stayed: [
        "The walls and their colour",
        "Both windows",
        "The built-in wardrobe",
        "The oak floor",
      ],
      issues: [],
      checkedOn: "2026-12-25",
    },
  },
];

/** Visitors see only published examples. In development, all of them. */
export function visibleExamples(examples = SHOW_ROOM, development = process.env.NODE_ENV === "development") {
  return examples.filter(({ published }) => published || development);
}

export function imageName({ id }: Pick<ShowRoomExample, "id">, which: "before" | "after") {
  return `${id}-${which}.webp`;
}

export function imageAddress(example: Pick<ShowRoomExample, "id" | "published">, which: "before" | "after") {
  return `${example.published ? "/show-room" : "/dev/show-room"}/${imageName(example, which)}`;
}
