# Brief: RoomCove results and confirmation illustrations

Status: assets created locally under `asset-briefs/outputs/results/`; ready for visual review. Follow [production-standards.md](production-standards.md).

## Purpose and two states

Create a related pair of 800 × 600 transparent illustrations. These are supporting UI illustrations, not alternate logo marks. Match the room-corner perspective, terracotta/teal accents, cream floor, and warm restrained lighting without copying or distorting the canonical mark.

1. **Results empty state:** an inviting simplified room with an arched niche and a small blank plan card beside it. Keep furniture suggestions as faint outline shapes; avoid a checkmark, completed price list, or other suggestion that a makeover already exists. Supporting instructional copy belongs in HTML outside the image.
2. **Plan saved confirmation:** the same scene with three small solid furniture forms and a plan card containing short neutral lines and a single completion tick. Do not include fake prices or readable text. The composition should communicate completion without adding another logo-like sparkle.

Use reduced-saturation terracotta/teal, slate/ink linework, cream surfaces, and one amber highlight. Keep soft shading close to the objects; avoid heavy external shadows, people, photo textures, and clutter. Leave 60 px clear space around visible artwork.

## Deliverables

Output folder: `asset-briefs/outputs/results/`.

- `roomcove-results-empty.png` and `roomcove-plan-saved.png`, 800 × 600 RGBA.
- Optimized transparent WebP versions and light/dark comparison previews.
- Editable vector/layered source. Deliver SVG only if the scene is actually authored as vector artwork; identify any embedded raster imagery.
- Manifest and short suggested alt text for each state. If the image is decorative beside equivalent UI copy, integration may use empty alt text.

## Generation prompt

Create an uncluttered isometric room-corner UI illustration in RoomCove's warm terracotta, teal, cream, and slate palette. A modest arched niche, three minimal furniture suggestions, and a separate small plan card. Soft gradients, restrained texture, friendly clean geometry, generous margins, no people, words, prices, logo wordmark, or watermark. Produce [EMPTY STATE: faint outline furniture, blank plan card, no completion symbol / SAVED STATE: three solid furniture forms, neutral card lines and one completion tick]. Use the same framing and viewpoint for both states. Deliver actual transparent background; do not render a checkerboard.

## Acceptance

States are visually related and semantically distinct, remain legible at 320 px width, preserve alpha, and contain no accidental text or completion cues in the empty state.
