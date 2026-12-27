# Saved room (`/room/[id]`)

**Purpose:** confirm the room is saved and give the visitor one way to continue. This is the link they keep.
**Entry:** after step 1 saves, or from the room's link.
**Exit:** the next unfinished step (brief, options or result), or Edit.

## Layout

- `RoomPage studio`. Title "Your room is saved".
- The saved photo (`/room/{id}/photo`), with alt text "Your room now". It is not optimised (private).
- Answers as a list. Each answer is written by `describe()`.
- Actions:
  - "See my redesign" when a redesign exists (to `/result`).
  - "See my options" when options exist (to `/options`).
  - "See my room brief" when a brief exists (to `/brief`).
  - Otherwise a step button "See the brief" that posts to `/api/rooms/{id}/brief`, then moves on.
  - "Edit my answers" link to `/edit`.

**Verify before building:** the exact button labels above come from a summary. Check them against `web/app/room/[id]/page.tsx`.

## States

- Brief step running: the step button shows its working label and the page stays open.
- Step failure: the shared failure messages (`shared.md` section 7).
- A sample-mode room carries the sample label.

## Build prompt

```
Build the saved room overview per docs/ui/pages/04-room-overview.md. Choose the single primary action by where the room is in the flow. Use the shared step button. Verify labels against web/app/room/[id]/page.tsx.
```
