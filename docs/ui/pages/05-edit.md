# Edit your room (`/room/[id]/edit`)

**Purpose:** change the answers or the photo of a saved room.
**Entry:** "Edit my answers" on the saved room.
**Exit:** on save, the room page (`/room/{id}`).

## Layout

- `RoomPage wide studio`. Title "Edit your room".
- Intro depends on state:
  - With a design: "Saving changes here clears your brief, options and redesign, so we can start again from your new answers."
  - Without: "Update your answers and photo here, then save to keep your room up to date."
- `RoomForm` with the room's id and answers. Same fields as step 1 (`03-start.md`). The photo shows the saved photo, and the button reads "Replace photo".
- Voice control follows the same rule as step 1.

## States

- Design exists: the warning intro is shown before saving. It must be visible, not hidden in a tooltip.
- Save: "Saving…". Errors as step 1.

## Build prompt

```
Build the edit page per docs/ui/pages/05-edit.md. Reuse RoomForm with the room prop. Show the intro that matches whether a design exists.
```
