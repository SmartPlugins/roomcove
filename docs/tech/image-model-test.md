# Image model test

**Nano Banana 3 did best and is now the app's image model.** It was tested on 2026-12-25 against FLUX.2 pro and FLUX Kontext pro, all through 1min.AI.

This was a small test: three rooms and one try each. None of the rooms had furniture, so it does not show whether a visitor's own furniture is kept.

## Results

Each image was judged against the six checks the [design brief](../features/design-brief.md) had at the time. A pass needs all six.

| Model | Bedroom | Kitchen | Living room | Time per image | Most credits per image |
| --- | --- | --- | --- | --- | --- |
| Nano Banana 3, 1K | Pass | Near miss | Pass | 9.5 to 10.3 s | 103,000 |
| FLUX.2 pro | Fail | Fail | Fail | 10.3 to 11.9 s | 45,000 |
| FLUX Kontext pro | Fail | Fail | Fail | 6.0 to 6.6 s | 40,000 |

Credits are estimates from 1min.AI's listed prices, up to about 564,000 for all nine images. 1min.AI did not report what it charged. There were no errors.

## What each model did

| Model | Wall position | Wall finish | Mistakes |
| --- | --- | --- | --- |
| Nano Banana 3 | Held in all three rooms | Believable in the kitchen and living room | Kitchen: added a light switch and drawers, painted the ceiling, removed the loose wires. Living room: sofa wider and more beige than asked |
| FLUX.2 pro | Held in two rooms; the kitchen doorway shifted slightly | Good in the kitchen; the living room wall stayed rough | Bedroom: bedside table on the wrong side, sockets moved. Kitchen: added ceiling lights, a hole in the worktop and doubled handles |
| FLUX Kontext pro | Held in the kitchen; the living room windows shifted slightly; the bedroom became a different room | Smooth, but the kitchen kept its bare sockets and wires | Kitchen: two cabinets without doors, added a hob. Living room: L-shaped sofa |

The bedroom walls were already finished and were not meant to change.

## How it was run

- **Rooms:** an unfinished kitchen, an unfinished living room, and a finished but empty bedroom.
- **Method:** every model got the same photo and the same instruction, once, with no retries. Positions were checked by laying the edges of each result over the original.
- **Images:** kept on the computer that ran the test, in `web/.data/compare`, and not committed.

## What changed afterwards

- The app's image model went from FLUX.2 pro to Nano Banana 3.
- The instruction now says that the ceiling's finish, visible wires, switches, sockets, lights, doors and drawers stay as they are, and asks for exact widths, colours and sides. **This new wording has not been tested with real AI yet.**

## Next test

Use at least one furnished room, to see whether furniture that must stay is kept, and repeat the kitchen with the new wording.
