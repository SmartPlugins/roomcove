# Show Room (`/show-room`)

**Purpose:** show real examples, before and after, so a visitor understands the product before trying it.
**Entry:** menu "Show Room" (only when examples exist), the hero link.
**Exit:** an example (`/show-room/{slug}`), or Room Studio when empty.

## Layout

- `RoomPage wide`. Title "Show Room". Intro "See how RoomCove works".
- When examples exist: `ShowRoomCarousel` (shared section 12).
- Under it, a note: "The “After” images are made by AI." When any example is unpublished, the note adds: "Not published yet: only people running the app in development can see these rooms."
- When none exist: an empty block with `BrandIllustration state="empty"`, "Our first examples are coming soon." and a "Room Studio" button.

## States

- Empty: as above. The menu hides this link too.
- Carousel resting, moving, paused: shared section 12.
- Reduced motion: no sweep.

## Build prompt

```
Build the Show Room index per docs/ui/pages/09-show-room.md and shared.md section 12. Only published examples appear in production.
```
