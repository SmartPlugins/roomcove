# Home (`/`)

**Purpose:** explain RoomCove in one screen and send the visitor into Room Studio.
**Entry:** the site address, the menu's Home and How links (`/#home`, `/#how`, `/#get`).
**Exit:** "Room Studio" (`/start`), "See examples in the Show Room" (`/show-room`, only when examples exist), "About RoomCove" (`/about`).

## Layout (top to bottom)

1. Header (shared, section 4 of `shared.md`).
2. **Hero** (`#home`): `LandingTagline`, `HeroBackdrop`, `HomeMarginLogo`. Primary button "Room Studio". Secondary link "See examples in the Show Room", shown only when `visibleExamples()` is not empty.
3. **How** (`#how`): three steps, each a numbered card. The steps follow the room flow: your room, the brief, the options and the redesign. Copy lives in `web/app/page.tsx`.
4. **What you get** (`#get`): one example plan card. Example values: budget $500, total $445, left $55. The card is labelled as an example.
5. **About** block: a short line and two buttons, "Room Studio" (`/start`) and "About" (`/about`).
6. Footer (shared).

## States

- Examples available: Show Room link visible.
- No examples: Show Room link and the menu item are both hidden.
- Reduced motion: hero backdrop and tagline show their final state at once.

## Build prompt

```
Build the Home page per docs/ui/pages/01-home.md and docs/ui/shared.md. Use RoomPage without studio props. Keep the copy from web/app/page.tsx. Hide the Show Room link when visibleExamples() is empty. Check at 375px wide.
```

**Open:** copy is referenced, not reproduced. Read `web/app/page.tsx` for exact text when editing.
