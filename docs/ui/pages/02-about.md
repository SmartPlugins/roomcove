# About (`/about`)

**Purpose:** tell the story behind RoomCove and the idea behind the identity.
**Entry:** footer "About RoomCove", menu "About", Home's About block.
**Exit:** "Room Studio" (`/start`).

## Layout (top to bottom)

1. Header (shared). Main has `tabIndex={-1}`. Does not use `RoomPage`.
2. **Hero**: eyebrow "About RoomCove"; heading "A spark of possibility."; lead text about seeing your room as it could be. A reveal panel (`BrandMotion variant="about"`) with the caption "From an unfinished outline to a room, reimagined."
3. **Story** ("It's still your room."): two paragraphs. Aside "You stay in charge." with three bullets: keep the things that matter, choose the changes, let your budget guide the possibilities.
4. **Identity** ("From sketch to spark."): intro paragraph, then three colour cards: Warm terracotta, Cool teal, The amber spark.
5. **Path** ("From an idea to your next step."): four numbered steps: Your room, Your priorities, Your possibilities, Your next move. Then the invitation with "Room Studio" and "Costs are estimates to help you plan."
6. Footer (shared).

## States

- Reveal animation: plays once. With reduced motion, the end frame shows at once.
- No data. The page is static.

## Build prompt

```
Build the About page per docs/ui/pages/02-about.md. Keep the copy from web/app/about/page.tsx word for word. Keep main tabIndex -1 and id main-content. Check reduced motion.
```
