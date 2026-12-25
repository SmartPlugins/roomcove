# Phase 0: photo to redesign

A visitor uploads one room photo, says what they want and what they can spend, picks from three improvement options, and sees their own room redesigned.

It is built as a Next.js app in [`web/`](../../web/README.md), planned for Vercel. All eight features are built and work on your own computer. The AI steps use sample results there. The image step has been tried with real AI on three rooms, through the comparison script. The brief and options have not. The Show Room has three checked results, not published yet.

Nano Banana 3 creates the redesigned image, because it did best in the [first image test](../tech/image-model-test.md). FLUX.2 pro and FLUX Kontext pro can be chosen instead. A separate vision model reads the photo and writes the brief; 1min.AI is proposed for testing and is not yet confirmed. Both sit behind interfaces so they can be swapped. The app reaches both through 1min.AI for now. FLUX direct is optional until the account has credits.

## Features

| # | Feature | What the visitor gets |
| --- | --- | --- |
| 1 | Room photo | Upload or take one photo |
| 2 | Ideas and budget | A short form for budget, style, ideas and what must stay |
| 3 | Room brief | Their request turned into structured data, shown as a summary they can correct |
| 4 | Improvement options | Three costed ways to improve the room, all within budget |
| 5 | Redesigned image | A new image of the same room, showing the chosen option |
| 6 | Result page | A before/after slider and the costed list |
| 7 | Limits and errors | Clear messages, and no runaway AI costs |
| 8 | Show Room | Examples of real rooms, with the request and the result |

Build them in this order. Each one works before the next starts.

## 1. Room photo
- **Does:** accepts one JPG, PNG, WebP or HEIC photo, from the camera or a file. Shrinks it to 1600 pixels on the long side, removes location data, and saves it to a private session.
- **Rules:** the session address uses a long random ID. Server code checks it on every read and write.
- **Done when:** a photo taken on a phone uploads, survives a reload, and cannot be opened without the session ID.

## 2. Ideas and budget
- **Does:** collects room type, budget, style (default "Match my room"), mood, ideas in the visitor's own words, what must stay, and optional wall sizes and ceiling height.
- **Rules:** only the photo and the budget are required.
- **Done when:** the form works on a phone and its answers are saved with the session.

## 3. Room brief
- **Does:** the AI looks at the photo, reads the answers, and returns one JSON object: the room brief. Every later step reads the brief, not the raw form.
- **Shows:** a plain summary, such as "Living room, grey sofa stays, warmer look, $500". The visitor can correct it before continuing.
- **Rules:** code checks the fields. Anything the AI guessed goes in `assumptions` and is shown. Budget, wall sizes and what must stay are copied from the form, never rewritten by the AI.
- **Done when:** three different rooms each give a valid brief, and a correction changes it.

```json
{
  "version": 1,
  "room": {
    "type": "living room",
    "fixed": ["window on the left wall", "door on the right"],
    "items": [{ "id": "sofa-1", "name": "grey three-seat sofa", "must_stay": true }],
    "look": { "colours": ["white", "grey"], "materials": ["oak floor"], "light": "daylight from the left" }
  },
  "walls": [{ "name": "Wall A", "length_in": 144 }],
  "ceiling_in": 96,
  "goals": { "style": "match my room", "mood": "warm", "ideas": "cosier, more storage", "avoid": [] },
  "budget_usd": 500,
  "assumptions": ["The floor is oak"]
}
```

## 4. Improvement options
- **Does:** offers three options from the brief: **Quick refresh** (about a third of the budget), **Balanced** (about two thirds) and **Full budget**. Each has furniture moves, which are free, and a ranked list of changes with estimated costs.
- **Rules:** code adds up the costs and drops the lowest-ranked paid items until each option fits its limit. An item wider than its wall is replaced by the closest one that fits, or dropped, with a note. Changes stay close to the room's existing look. An item that would replace something that must stay is dropped, with a note. The visitor can untick any item in the option they pick, and the total updates, before the image is made.
- **Ready for Phase 1:** each item has an empty `product` field, where a real shop item can go later.
- **Done when:** all three options stay within budget at $100 and at $2,000, and respect what must stay.

```json
{
  "id": "balanced",
  "summary": "Warmer light and better storage",
  "moves": [{ "item_id": "sofa-1", "to": "against the back wall", "reason": "Opens up the window" }],
  "items": [{
    "rank": 1, "title": "Warm floor lamp", "reason": "Softens the evening light",
    "look": "slim brass stand with a cream shade", "position": "to the right of the sofa",
    "cost_usd": 60, "replaces": null, "width_in": 12, "wall": "Wall A", "why": "asked", "product": null
  }],
  "total_usd": 60
}
```

## 5. Redesigned image
- **Follows:** the [design brief](design-brief.md), which combines RoomCove's principles, the facts about the room and the visitor's wishes. It is not yet confirmed by the user.
- **Does:** edits the original photo to show the option the visitor picked, without the items they unticked. Only the picked option gets an image, which keeps AI costs down.
- **Rules:** same view, framing, proportions and daylight as the photo. Walls, windows and doors do not move. Anything not in the option looks the same as before. If testing shows the structure keeps moving, use restyle-only mode.
- **Done when:** three real rooms pass a side-by-side check.

## 6. Result page
- **Does:** shows the before/after slider, the moves, the changes with costs, the total and what is left of the budget. The visitor can go back and pick another option, or try the image again.
- **Rules:** costs are labelled as estimates. The image is labelled as an impression, not a drawing to scale.
- **Done when:** the slider works by touch, mouse and keyboard, and both images line up.

## 7. Limits and errors
- **Does:** limits images per visitor (5 a day) and for the whole app (20 a day). Briefs and options have higher limits of their own. The numbers are in `web/lib/settings.ts`. Shows a friendly message for each failure, and keeps the visitor's work.
- **Done when:** each message can be triggered, and a failed AI call does not use up a try.

## 8. Show Room
- **Gallery (`/show-room`):** a stack of tilted cards, one for each room. The divider on the front card sweeps between before and after once, which takes 8 seconds. Then the card drops away and the next room comes forward. Large Previous and Next buttons, the room names and Pause sit right beside the stack, or under it on a phone. Arrow keys and swipes work too. Pointing at the stack holds it still. After a visitor picks a room, its divider sweeps once more and everything rests until they press Play. With reduced motion set, nothing moves by itself. Clicking the front card opens its example page, and clicking a card behind brings it forward.
- **Example page (`/show-room/kitchen`):** the image is on the left, with Before, After and Slider tabs. The request and the exact instruction sent to the AI are on the right, then what changed, what stayed and what the AI got wrong. On a phone the image comes first.
- **Rules:** only real AI results appear, labelled with the model that made them. Each one is checked against the [design brief](design-brief.md) first, and anything the AI got wrong is stated on its page. The current requests were written by RoomCove for the test, and the page says so.
- **Publishing:** every example starts unpublished and can be seen only in development. Publish one only when we may use its photo. In production, the page and images of an unpublished example don't exist. The menu link appears once there is a published example.
- **Done when:** at least one published example has a checked result, and the page works on a phone and by keyboard.

## Open question

How long are photos kept? Proposed: photos and results are deleted 30 days after the last visit. Not yet confirmed.

## Later phases

| Phase | Adds |
| --- | --- |
| 1 | Real products from shops such as IKEA, Rooms To Go and Ashley, matched to the room's theme and budget |
| 2 | Assistant chat, changes through chat, share link, several photos, continue on your phone, sample room |
| 3 | Voice or phone calls, floor plan, email, LiDAR room scan, augmented reality |

Before Phase 1, check how each shop allows its product data, prices and photos to be used.
