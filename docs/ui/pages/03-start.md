# Room Studio, step 1: your room (`/start`)

**Purpose:** collect the photo, budget and answers for a new room.
**Entry:** "Room Studio" buttons anywhere.
**Exit:** on save, the browser goes to `/room/{id}` (full page load).

## Layout

- `RoomPage wide step={1}`. Title "Tell us about your room". Intro: "We only need a photo and a budget. The rest helps us match your taste. Next, you'll check what we understood."
- `RoomForm` with no room prop. Fields in this order:
  1. Photo (required). Section 6.1 of `shared.md`.
  2. Budget in US dollars (required). Dictation enabled.
  3. Room type (optional select, "Choose a room").
  4. Style (optional select, default style).
  5. Mood (optional select, "No preference").
  6. What would you like to change? (optional textarea, 2000 max, dictation). Placeholder "For example: cosier in the evening, with more storage".
  7. What must stay? (optional list, `shared.md` 6.3).
  8. Wall sizes and ceiling height (optional, collapsed, `shared.md` 6.2).
- Actions: "Speak your answers" (when voice is enabled), then "Save my room" (primary, big). Save errors appear below.

## States

- Empty: all fields blank, walls A to D.
- Validation error: field errors, first invalid field focused, "Check the highlighted answers above."
- Photo missing: "Add a photo of your room."
- Saving: button reads "Saving…", disabled.
- Connection failure: "We couldn't save your room. Check your connection and try again."
- Server failure: "We couldn't save your room. Try again."
- Voice on: speak control visible. Voice off: no speak control, no error.

## Build prompt

```
Build the Room Studio step 1 page per docs/ui/pages/03-start.md and shared.md section 5 and 6. Use RoomForm with no room. Validation limits come from lib/room.ts. Voice control only when voiceEnabled. Check keyboard order: photo, budget, room type, style, mood, ideas, must stay, walls, speak, save.
```
