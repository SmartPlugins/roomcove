# Room Studio, step 2: check the brief (`/room/[id]/brief`)

**Purpose:** let the visitor correct what the AI understood before options are planned.
**Entry:** the saved room, or the brief step.
**Exit:** "See my options" (posts the corrections, then goes to `/options`).

## Layout

- `RoomPage wide step={2}`. Title "Is this right?".
- Summary of the brief, from `summarise()`.
- "What we assumed" list.
- Hint: corrections are for the things the AI got wrong. Link to edit the answers.
- `BriefForm` with these fields:
  - Room type (select) and Light (text).
  - Windows, doors and built-in things, one per line.
  - "What's in the room": a list of items, each with a name, a "Must stay" checkbox and a remove button. "Add an item" below.
  - Colours and materials, one per line.
  - Style and mood (selects).
  - What you'd like to change (textarea).
  - What to avoid, one per line.
- Action: "See my options" (primary). Working label "Planning your options…".
- Hint when options already exist: "If you change anything here, we'll plan new options and clear your redesign."

## States

- Items: an item with an empty name is flagged ("Item {n}" field, error), and the list error shows below.
- Save failure: the shared failure messages.
- Corrections are kept even when the AI step fails, so the visitor does not retype them.

## Build prompt

```
Build the brief step per docs/ui/pages/06-brief.md and shared.md sections 5, 7 and 9. The corrections are sent to /api/rooms/{id}/options. Keep one line per item in the textareas.
```
