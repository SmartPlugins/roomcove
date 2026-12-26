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
  /** The brief from the brief step, the input to the image generator. Shown on the page for the build. */
  /** The brief the workflow returned for this room: the room, its fixed parts, the changes and the look. */
  brief?: Record<string, unknown>;
  /** Only for a real image made by AI from this instruction, once checked. Never a sample. */
  result: ShowRoomResult;
};

/** Shows the technical panel (the brief) on the example pages and the Room Studio result page, for the build only. On when SHOWROOM_SHOW_TECHPANEL is set to on or true in the environment (for example in .env.local). */
export const SHOWROOM_SHOW_TECHPANEL = ["on", "true"].includes(process.env.SHOWROOM_SHOW_TECHPANEL ?? "");

export const SHOW_ROOM: ShowRoomExample[] = [
  {
    id: "kitchen",
    brief: {
      "type": "kitchen",
      "fixed": [
        "a sliding window centrally positioned on the back wall",
        "a doorway on the left wall leading to another room",
        "unfinished plaster walls and floor throughout the room",
        "built-in base cabinet carcasses along the back and right walls",
        "exposed plumbing pipes under the central section of the back base cabinets",
        "exposed electrical wiring on the left and right walls",
        "a vertical duct pipe on the right wall near the ceiling",
        "a ceiling light wire hanging in the center of the ceiling"
      ],
      "items": [],
      "look": {
        "colours": [
          "gray #808080",
          "concrete #9A9A9A"
        ],
        "materials": [
          "concrete",
          "plaster",
          "wood"
        ],
        "light": "natural daylight coming from the window on the back wall"
      },
      "avoid": [],
      "assumptions": [
        "the room is currently under construction and unfinished",
        "there are no movable items present in the room"
      ]
    },
    title: "Teal kitchen",
    summary: "Finish the walls, and add teal cabinets and a pale stone worktop.",
    published: true,
    width: 1280,
    height: 960,
    alt: "Kitchen with bare plaster walls, open cabinet frames and a metal duct hanging from the ceiling",
    words: "Finish this kitchen. Paint the walls a warm white, and add teal cabinet doors, a pale stone worktop with a sink, and a hood over the duct.",
    instruction: `Edit image 1, a photo of a real kitchen. The result is a photo of the same room, taken from the same spot with the same lens, framing and daylight.

Keep in exactly the same position, size and shape as in image 1: the walls, ceiling, floor area, the wide grey-framed window in the back wall, the open doorway to the hall in the left wall, the L-shaped run of base cabinets along the back and right walls, with the same number and width of openings, the worktop height and the sink cut-out below the window and the bare ceiling with its hanging wires. Only the surfaces named below get a new finish.

Make these changes:
1. The bare plaster walls: finished smooth and painted warm white (#F3EDE4), with every wall, corner and opening on the same line as before and plain white covers on the open sockets.
2. Cabinet doors: flat fronts in muted teal (#3A6F79) with one slim brass handle each, covering every existing opening, including the one below the sink, placed on the existing base cabinet frames.
3. Worktop: pale stone (#E4DDD2), the same shape and height as the existing one, with a sink and brass tap, placed on top of the existing base cabinets, with the sink in the cut-out below the window.
4. Cooker hood: plain white, about as wide as two cabinet doors, placed on the right wall where the metal duct comes down, covering the duct.

Overall feel: warm, in the room's current style. New pieces match the room's existing grey window frame and pale concrete floor.

Apart from the changes above, everything looks the same as in image 1. The ceiling keeps its finish, visible wires and pipes stay, and the room has the same number of switches, sockets, lights, doors and drawers. New furniture has the stated size, colour and position, is realistic in size, rests on the floor, and has shadows that match the daylight from the back window.`,
    result: {
      model: "Nano Banana 3",
      alt: "The same kitchen with warm white walls, teal cabinets with brass handles, a pale stone worktop with a sink and brass tap, and a white unit on the right wall",
      changed: [
        "Walls painted warm white",
        "Teal cabinet doors with brass handles",
        "A pale stone worktop with a sink and brass tap",
        "A white unit on the right wall in place of the duct",
      ],
      stayed: [
        "The window and the doorway",
        "The cabinet layout",
        "The concrete floor and the ceiling with its hanging wire",
      ],
      issues: [
        "The white unit reaches up toward the ceiling, which is taller than a cooker hood",
      ],
      checkedOn: "2026-12-25",
    },
  },
  {
    id: "living-room",
    brief: {
      "type": "living room",
      "fixed": [
        "large glass sliding door and window on the left wall with dark frames",
        "rough unfinished concrete ceiling with visible panel seams",
        "built-in wall shelving unit with multiple shelves on the back wall"
      ],
      "items": [],
      "look": {
        "colours": [
          "grey #808080",
          "beige #D2B48C"
        ],
        "materials": [
          "concrete",
          "glass",
          "metal"
        ],
        "light": "bright natural daylight comes from the left side"
      },
      "avoid": [],
      "assumptions": [
        "the walls and floor are unfinished concrete requiring finishing as per visitor ideas",
        "there are no movable items currently in the room"
      ]
    },
    title: "Warm living room",
    summary: "Finish the walls, and add a cream sofa and a round oak table.",
    published: true,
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
    brief: {
      "type": "bedroom",
      "fixed": [
        "a white built-in wardrobe in the corner between the walls",
        "two tall multi-pane windows with black railings on the right wall",
        "a smooth white ceiling with a single recessed light fixture on the upper right"
      ],
      "items": [],
      "look": {
        "colours": [
          "warm white walls #F5F5F0",
          "light wood flooring #D4B895",
          "pure white built-in wardrobe #FFFFFF"
        ],
        "materials": [
          "painted drywall",
          "light wood flooring",
          "glass windows",
          "painted wood wardrobe"
        ],
        "light": "soft natural daylight coming from the windows on the right"
      },
      "avoid": [],
      "assumptions": [
        "the room is empty except for the built-in wardrobe",
        "flooring material is engineered wood or laminate"
      ]
    },
    title: "Calm bedroom",
    summary: "Add an oak bed, a bedside table and a terracotta rug.",
    published: true,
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
  {
    id: "media-room",
    brief: {
      "type": "other",
      "fixed": [
        "a large glass double door with black metal frame on the left wall",
        "a doorway leading to a hallway on the right side of the main wall",
        "a built-in shelving unit and lower cabinet structure on the far right wall",
        "a dark wooden door visible down the hallway on the right",
        "recessed spotlights in the ceiling",
        "four exposed wooden ceiling beams running across the width of the room",
        "plastered concrete ceiling with a matte finish",
        "electrical outlets placed at intervals along the base of the walls"
      ],
      "items": [],
      "look": {
        "colours": [
          "light grey #D3D3D3",
          "dark brown #4A3B32",
          "black #1C1C1C"
        ],
        "materials": [
          "concrete #D3D3D3",
          "wood #8B5A2B",
          "glass #FFFFFF",
          "metal #1C1C1C"
        ],
        "light": "natural daylight coming from the left side through the glass door"
      },
      "avoid": [],
      "assumptions": [
        "the room is currently unfurnished except for built-in fixtures",
        "the floor is made of concrete matching the walls",
        "the exact dimensions of the room and items are unknown from the photo"
      ]
    },
    title: "Media room",
    summary: "Add theatre seating, a projector and a wine cabinet, and darken the screen wall.",
    published: true,
    width: 1280,
    height: 720,
    alt: "Empty concrete room with black-framed windows, now a media room with three reclining seats facing a screen",
    words: "This will be a media room with a projector and sound system. Darken the screen wall, and add a wine cabinet with storage and theatre seating.",
    instruction: `Edit image 1, a photo of a real media room. The result is a photo of the same room, taken from the same spot with the same lens, framing and daylight.

Keep exactly as in image 1: the walls, ceiling, floor area and the windows, doors and built-in fixtures.

Make these changes:
1. Theatre seating: two or three reclining dark fabric seats in a row, placed facing the screen, on the floor.
2. Projector and sound system: ceiling projector and slim speakers on the side walls, placed on the ceiling and side walls facing the seating.
3. Wine cabinet and storage: dark wood cabinet with wine racks and closed doors, placed against a wall beside the screen.
4. Darker screen wall: deep charcoal paint on the wall with the screen, placed behind the seating.

Overall feel: cosy, in a modern style. New pieces match the room's existing dark, cosy tones, dark wood and soft fabric.

Apart from the changes above, everything looks the same as in image 1. The ceiling keeps its finish, visible wires and pipes stay, and the room has the same number of switches, sockets, lights, doors and drawers. New furniture has the stated size, colour and position, is realistic in size, rests on the floor, and has shadows that match the low, warm light.`,
    result: {
      model: "Nano Banana 3",
      alt: "The same room with three reclining seats facing a large screen on a charcoal wall, a ceiling projector and a wine cabinet",
      changed: [
        "Three reclining seats facing the screen",
        "A large screen on a charcoal wall with a ceiling projector",
        "A walnut wine cabinet with racks",
        "Small speakers on the side walls",
      ],
      stayed: [
        "The black-framed windows and doors",
        "The exposed beams and concrete floor",
        "The built-in shelves on the right",
      ],
      issues: [
        "The charcoal covers more of the back wall than we asked for",
        "The speakers are small",
      ],
      checkedOn: "2026-12-26",
    },
  },
  {
    id: "blush-living-room",
    brief: {
      "type": "living room",
      "fixed": [
        "white walls surrounding the room",
        "white ceiling with a smooth finish",
        "light wood flooring",
        "air conditioning unit mounted on the upper left wall",
        "air conditioning unit mounted on the upper right back wall",
        "doorway opening on the left wall",
        "doorway opening on the right back wall leading to another room",
        "large glass sliding door and windows at the back wall with white sheer curtains",
        "intercom mounted on the right wall"
      ],
      "items": [
        {
          "name": "light grey sofa with wooden legs, approx. 220 cm wide",
          "must_stay": null
        },
        {
          "name": "dark blue throw pillow on the sofa, approx. 45 cm wide",
          "must_stay": null
        },
        {
          "name": "teal throw pillow on the sofa, approx. 45 cm wide",
          "must_stay": null
        },
        {
          "name": "beige throw pillow on the sofa, approx. 50 cm wide",
          "must_stay": null
        },
        {
          "name": "grey throw pillow on the sofa, approx. 50 cm wide",
          "must_stay": null
        },
        {
          "name": "knitted beige throw blanket draped over the sofa",
          "must_stay": null
        },
        {
          "name": "round wooden coffee table, approx. 90 cm diameter",
          "must_stay": null
        },
        {
          "name": "small potted plants and candles on the coffee table",
          "must_stay": null
        },
        {
          "name": "area rug with muted green and beige abstract pattern, approx. 200x300 cm",
          "must_stay": null
        },
        {
          "name": "large fiddle-leaf fig plant in a terracotta pot near the back window, approx. 180 cm tall",
          "must_stay": null
        },
        {
          "name": "wooden dining table with several wooden chairs in the background area, approx. 160 cm long",
          "must_stay": null
        },
        {
          "name": "wooden open bookshelf against the right wall, approx. 100 cm wide",
          "must_stay": null
        },
        {
          "name": "books and decorative bowls on the bookshelf",
          "must_stay": null
        },
        {
          "name": "black multi-arm ceiling chandelier with brass shades, centered",
          "must_stay": null
        }
      ],
      "look": {
        "colours": [
          "white",
          "light wood",
          "grey",
          "muted green",
          "blue",
          "black"
        ],
        "materials": [
          "wood",
          "fabric",
          "glass",
          "metal",
          "ceramic"
        ],
        "light": "bright natural daylight coming from the large back window"
      },
      "avoid": [],
      "assumptions": [
        "exact dimensions of furniture are estimated visually from the photo"
      ]
    },
    title: "Blush living room",
    summary: "Paint the walls blush pink, and add a sand rug, orange cushions and a floor lamp.",
    published: true,
    width: 1280,
    height: 714,
    alt: "Light living room with a grey sofa, a round oak table and a floor lamp, now with blush pink walls and a sand rug",
    words: "Paint the walls a soft blush pink, and add a sand-coloured rug, terracotta cushions on the sofa and a slim brass floor lamp.",
    instruction: `Edit image 1, a photo of a real living room. The result is a photo of the same room, taken from the same spot with the same lens, framing and daylight.

Keep exactly as in image 1: the walls, ceiling, floor area and the windows, doors and built-in fixtures.

Make these changes:
1. Wall paint: soft blush pink (#E8C9BC) on the main walls, placed on all walls, keeping the windows, doors and built-in fixtures.
2. Flat-weave wool rug: warm sand (#D9C4A3), placed on the floor in the centre of the room.
3. Slim brass floor lamp: cream shade, about shoulder height, placed in an empty corner.
4. Two cushions: terracotta fabric (#C9735A), placed on the main seat.

Overall feel: warm, in the room's current style. New pieces match the room's existing light, airy tones, light oak and soft fabric.

Apart from the changes above, everything looks the same as in image 1. The ceiling keeps its finish, visible wires and pipes stay, and the room has the same number of switches, sockets, lights, doors and drawers. New furniture has the stated size, colour and position, is realistic in size, rests on the floor, and has shadows that match the bright daylight.`,
    result: {
      model: "Nano Banana 3",
      alt: "The same living room with blush pink walls, a sand rug, orange cushions on the grey sofa and a floor lamp",
      changed: [
        "Walls painted soft blush pink",
        "A sand-coloured flat-weave rug",
        "Terracotta cushions on the sofa",
        "A slim brass floor lamp in the corner",
      ],
      stayed: [
        "The layout, windows and shelving",
        "The ceiling light fitting and wires",
      ],
      issues: [
        "The pink is strong on the right-hand wall, so it may be too bold",
      ],
      checkedOn: "2026-12-26",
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
