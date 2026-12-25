# RoomCove design brief

> Not yet confirmed by the user.

2026-12-25 · TechRich IT Solutions

Every redesign follows one brief that combines RoomCove's principles, the facts about the room and the visitor's wishes. RoomCove's code assembles it, so every visitor gets the same rules, and the image model receives only the part it needs to draw.

## What goes into the brief

| Part | Source | Contents |
| --- | --- | --- |
| Principles | RoomCove, the same every time | Same room, same view, believable furniture sizes, close to the room's current look |
| Requirements | The photo and the form | Walls, windows and doors, what must stay, wall sizes, budget |
| Wishes | The visitor | Ideas in their own words, style, mood, the option they picked and the items they kept ticked |

## Which part wins

When two parts conflict, the higher one wins. The visitor always sees a short note when a wish was changed or left out.

1. **The room itself.** Walls, windows, doors, ceiling, built-in fixtures and the camera view stay in the same position, size and shape. The surface of a wall can change: bare plaster, concrete or brick can be finished and painted. Exposed studs are treated as an open wall and closed on the same line. The ceiling's finish, visible wires, switches, sockets and lights stay as they are unless the visitor asks for a change.
2. **What must stay.** Items the visitor wants to keep are never replaced or removed.
3. **What fits.** New furniture is no wider than its wall, when the wall size is known.
4. **The budget.** The total never goes over it.
5. **The visitor's wishes.** Ideas come first, then style and mood.
6. **RoomCove's defaults.** Anything the visitor didn't mention stays close to how it looks now.

| The visitor asks for | What happens | Note they see |
| --- | --- | --- |
| "Remove the wall" | The wall stays; the layout is opened up instead | We keep walls where they are, so we opened up the layout. |
| A new sofa, but the sofa must stay | The sofa stays, with new cushions or a throw | We kept your sofa and refreshed it. |
| A sectional wider than the wall | The closest version that fits | We chose a smaller sofa to fit Wall B. |
| More than the budget covers | The lowest-ranked paid items are left out | We left out the armchair to stay within $500. |

## The instruction sent to the image model

Code fills in the brackets and leaves out any line with nothing in it. The wording says what should be there, because image models respond better to what is described than to lists of things to avoid. Prices, the budget and personal details are never sent.

```text
Edit image 1, a photo of a real [room type]. The result is a photo of the same room, taken from the same spot with the same lens, framing and daylight.

Keep exactly as in image 1: the walls, ceiling, floor area, [windows, doors, built-in fixtures and visible wires or pipes, each with its position], [the ceiling's finish] and [items that must stay, each with its colour and position].

Make these changes:
1. [Item to move]: now stands [new position].
2. [New item]: [material, one colour with hex code, width compared with something in the photo], placed [position, with left or right and what it stands beside].
3. [Surface or textile change]: [colour with hex code].

Overall feel: [mood], [style]. New pieces match the room's existing [colours and materials].

Apart from the changes above, everything looks the same as in image 1. The ceiling keeps its finish, visible wires and pipes stay, and the room has the same number of switches, sockets, lights, doors and drawers. New furniture has the stated size, colour and position, is realistic in size, rests on the floor, and has shadows that match the light from [direction].
```

When a wall or another surface gets a new finish, the second line starts "Keep in exactly the same position, size and shape as in image 1:" and ends "Only the surfaces named below get a new finish."

This wording was tightened after the [first image test](../tech/image-model-test.md), to stop the mistakes seen there. It has not been tested with real AI yet.

## Example

A visitor uploads a living room with a $500 budget. They want it "cosier, with more storage", and the grey sofa must stay.

```text
Edit image 1, a photo of a real living room. The result is a photo of the same room, taken from the same spot with the same lens, framing and daylight.

Keep exactly as in image 1: the walls, ceiling, floor area, the window on the left wall, the white door on the right, and the grey three-seat sofa's shape and colour.

Make these changes:
1. The grey sofa: now stands against the long back wall, facing the camera.
2. A flat-weave wool rug in warm sand (#D9C4A3), slightly wider than the sofa, placed under the front legs of the sofa.
3. A round storage ottoman in terracotta fabric (#C9735A), knee height, placed on the centre of the rug.
4. A slim brass floor lamp with a cream shade, a little taller than the window sill, placed to the right of the sofa.

Overall feel: warm and cosy, in the room's current style. New pieces match the room's existing oak floor and white walls.

Apart from the changes above, everything looks the same as in image 1. The ceiling keeps its finish, visible wires and pipes stay, and the room has the same number of switches, sockets, lights, doors and drawers. New furniture has the stated size, colour and position, is realistic in size, rests on the floor, and has shadows that match the light from the left.
```

## Settings

- **Source photo:** always the original, never an earlier redesign, so changes don't build up.
- **Model:** Nano Banana 3 at 1K, through 1min.AI. It is one setting in `web/lib/settings.ts`.
- **Prompt rewriting:** turned off where the model has that setting, such as `disable_pup: true` on FLUX.2 pro direct.
- **Size:** the same proportions as the original, at about 1 megapixel.
- **Record:** the model, the seed if it has one, and the brief are saved with each image, so a result can be traced and compared.

## How we test it

Use real room photos, with the same photo and instruction on every model and one try each. The [first test](../tech/image-model-test.md) compared three models on three rooms.

A result passes only if every line is true:

- [ ] Walls, windows, doors and ceiling are in the same place, even where their finish changed
- [ ] New wall finishes look believable
- [ ] The view and proportions match the original
- [ ] Everything that must stay is still there and looks the same
- [ ] Every requested change is visible, and nothing extra was added
- [ ] New furniture looks the right size for the room
- [ ] It looks like a real photo

If walls or windows keep moving, RoomCove uses restyle-only mode: colours, textiles, lighting and decor change, and furniture stays where it is.

## Before real visitors use it

This applies if a FLUX model is used directly. Terms for 1min.AI and Nano Banana 3 have not been checked yet, and need to be before launch.

Black Forest Labs' [API terms](https://bfl.ai/legal/flux-api-service-terms) say it may use submitted images and results to train its models. RoomCove needs to tell visitors this before they upload, or agree different terms with the company. Its terms also restrict photos of identifiable people, so the upload page should ask for a room with nobody in it.
