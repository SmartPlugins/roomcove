# RoomCove feature plan

25 December 2026

RoomCove turns a room photo and a budget into a redesign you can afford.

## How it works for a visitor

This is the full product. Phase 0 covers the photo, preferences, options, redesign and slider.

An assistant on the portal guides someone from room photos to a redesign that suits their taste, fits their walls and stays in budget.

1. A visitor opens the portal on a computer, and the assistant asks which room they want to change.
2. They scan a QR code, continue on their phone, and photograph each wall. The photos appear on the computer.
3. They type the length of each wall and the ceiling height.
4. The assistant asks about purpose, style, mood, what must stay, and budget. It suggests ideas as they answer.
5. The redesigned room appears with a before/after slider, a suggested rearrangement and a costed change list.
6. They type "make it warmer and keep my sofa", and the design updates.
7. They copy the plan link and share it.

## Features

Features are grouped by phase. Phase 0 is the basic product, from photo to redesign, and is planned in [phase-0.md](phase-0.md).

| Feature | Phase | First version |
| --- | --- | --- |
| Room photos | 0 | One photo in Phase 0; up to four from Phase 2 |
| Preferences | 0 | Budget, style, mood, ideas in the visitor's own words, and what must stay |
| Wall sizes | 0 | Optional. Typed length for each wall, plus ceiling height, in feet or metres |
| Room brief | 0 | The visitor's request as structured data, with a summary they can correct |
| Improvement options | 0 | Three costed options within budget; the visitor picks one |
| Rearrangement and costed change list | 0 | What to move, what to buy, and why, within budget |
| Redesigned image with before/after slider | 0 | Edits the main photo |
| Like-for-like comparison | 0 | Keeps the room's look and the photo's view; changes only what the visitor asked for or what the wall sizes require |
| Usage caps and clear error messages | 0 | Limits per visitor and for the whole app |
| Real products from shops | 1 | Items from shops such as IKEA, Rooms To Go and Ashley |
| Assistant on the portal | 2 | A text chat that asks questions, suggests ideas and starts the makeover |
| Changes through chat | 2 | One request at a time, each producing a new version |
| Continue on your phone | 2 | A QR code opens the same session, using the phone's camera |
| Shareable plan link | 2 | Image, list, sizes and budget on one page |
| Sample room | 2 | A saved result that visitors can open without a photo |
| Top-down floor plan | 3 | A simple drawing from the typed wall sizes |
| Speaking to the assistant, or calling a number | 3 | To be reframed after the main product works |
| LiDAR room scan | 3 | Would replace typed sizes with measured walls and depth |
| Augmented reality view | 3 | Furniture shown in a live camera view of the room |
| Email with the plan link | 3 | The copy-link button covers sharing for now |

## How the core should behave

- **The assistant leads, but never blocks.** It asks one question at a time and offers tappable answers. A visitor can skip a question or go straight to the makeover.
- **Scanning means guided photos for now.** The phone asks for one photo per wall. It does not measure anything.
- **Wall sizes check what fits.** Each suggested item has a rough width. If it is wider than its wall, the app looks for the closest version that fits, and drops it if there is none. The picture itself is an impression, not a drawing to scale.
- **List first, picture second.** The AI writes the rearrangement and change list, then edits the photo from it, so the two match.
- **The app does the arithmetic.** Code adds up the estimated costs and drops the lowest-ranked items until the total fits the budget.
- **The room keeps its shape.** Furniture can move. Walls, windows, doors and the camera angle cannot.
- **Restyle-only mode is the fallback.** If testing shows that walls or windows keep moving, the image changes only wall colour, textiles, lighting and decor. Furniture stays in place, and rearrangement ideas appear as written suggestions.
- **Before and after compare like for like.** The redesign keeps the same view, framing and light, and the room's existing look wherever the visitor has not asked for a change. If something they want does not fit the wall sizes, the app picks the closest version that fits and says what it changed.
- **Links are hard to guess.** Anyone with a session or plan link can open it without signing in. The upload screen says so.

## Build order

Phase 0 is built in the order given in [phase-0.md](phase-0.md). Later phases are planned when Phase 0 works.

## Risks and open questions

- **Image editing is supported, but untested on these rooms.** The image models we plan to use accept a photo and an instruction. Moving furniture while keeping the walls fixed is harder than restyling.
- **Every AI step costs credits.** When the 1min.AI credits run out, AI requests fail. FLUX direct is optional until the account has credits. The first test should record the credits used per makeover, which sets the caps.
- **The change list may come back malformed.** The AI services do not guarantee the format, so the app checks the list and asks once more.

Still to settle:

- [ ] Does "temperature" mean the room's mood, such as warm or cool colours? The plan assumes it does.
- [ ] Which three room photos will be used for the test?
