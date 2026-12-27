# Show Room example (`/show-room/[slug]`)

**Purpose:** explain one example in full: the request, what changed, what stayed, and what the AI got wrong.
**Entry:** a card on `/show-room`.
**Exit:** "Try it with your room" (`/start`), previous and next examples, "← Show Room".

## Layout

- `RoomPage wide`. Title is the example's title. Previous and next links sit on the title row.
- Back link "← Show Room" (to `/show-room#{id}`).
- The picture: `ExampleViewer` (Before, After, Slider), taller normal size (80%). Caption: "Made by AI with {model}. An impression, not a drawing to scale."
- Two cards:
  - "The request": source line "Example request written by RoomCove", the request words, and the budget ("Budget: $X") when set.
  - "How it turned out": "What changed", "What stayed", "What the AI got wrong". Empty issues show "Nothing that we spotted."
- "What RoomCove sent to the AI": the exact instruction, in a scrollable region (keyboard focusable). With the technical flag on, a second card shows the brief, or "No brief saved for this room yet."
- Unpublished notice (development only): "Not published yet: only people running the app in development can see this room."
- Bottom: "Try it with your room" (primary) and the previous and next links.

## States

- Unknown or unpublished slug in production: 404 (`dynamicParams` false).
- Only one example: no previous or next links.
- Reduced motion: viewer shows the end state.

## Build prompt

```
Build the example page per docs/ui/pages/10-show-room-example.md and shared.md section 10. Use generateStaticParams from visible examples. Keep the instruction region focusable and scrollable with arrow keys.
```
