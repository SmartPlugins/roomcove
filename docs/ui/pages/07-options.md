# Room Studio, step 3: pick an option (`/room/[id]/options`)

**Purpose:** compare three costed plans and choose which changes to make.
**Entry:** step 2 "See my options", or the saved room.
**Exit:** "Create my redesign" (goes to `/result`). No options means the page redirects to `/brief`.

## Layout

- `RoomPage wide step={3}`. Title "Pick an option".
- Intro: "about a minute or two…" note, and the hint that making options counts as one of today's redesigns.
- Three cards in a radio group labelled "Options":
  - Quick refresh, Balanced, Full budget. Order fixed.
  - Each card: radio with the name, "Up to {limit}" (one third, two thirds, all of the budget), the summary, the `Changes` list with tick boxes, and "Estimated total".
  - Balanced is selected first, unless a previous choice exists.
- Live line (`aria-live="polite"`): "{Option name}, {total} estimated".
- Action: "Create my redesign" (`StepButton`). Working label "Creating your redesign…" and the long-wait status line.
- If nothing is ticked: "Keep at least one change ticked." in place of the button.

## States

- Previous choice restored: the earlier option and tick boxes come back.
- Sample mode: the sample label appears.
- Failure: shared messages. A failed redesign does not use up a try.

## Build prompt

```
Build the options page per docs/ui/pages/07-options.md and shared.md sections 8 and 9. Keep the radio group, and make the live line update on every tick. Send optionId and the kept ranks to /api/rooms/{id}/redesign.
```
