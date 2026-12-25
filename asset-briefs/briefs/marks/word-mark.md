# Brief: RoomCove wordmark

Create the exact text **RoomCove** in [Eagle Lake](https://fonts.google.com/specimen/Eagle+Lake?preview.script=Latn), Regular (400), using the actual font outlines. Preserve its native glyph shapes and font kerning. This asset is the wordmark alone on a transparent canvas.

## Color treatment

Echo the two walls of the [reference room mark](logo-mark.md):

- **Room:** coral-to-terracotta vertical gradient, #E0825F at the top to #C0604A at the bottom.
- **Cove:** light-to-deep teal vertical gradient, #4C8A94 at the top to #2E5560 at the bottom.
- Keep the color boundary between the lowercase m and capital C, with no added space.
- Add a mild, elliptical amber gradient (#F2A65A) centered on the m/C junction, echoing the light inside the room logo. Use 44% peak opacity, fading to 18% at 55% of the radius and zero at its edge. Set the horizontal radius to 25% of the export width and the vertical radius to 75% of its height for a slightly broader glow. Clip this warmth inside the letters; preserve transparent counters and background. Keep the underlying terracotta and teal recognizable.
- These colors are the documented logo palette; they are not claimed as exact pixel samples from the textured PNG.
- Sand #F3EDE4 is a preview background only. Production SVG and PNG backgrounds remain transparent.
- This is a colored wordmark variant. The existing ink #1F2A33 variant remains appropriate where a single-color lockup is needed.

## Composition and delivery

- One line; exact casing RoomCove; preserve Eagle Lake's natural proportions without stretching or synthesized bold.
- Preserve letter counters as transparent holes. No tagline, room mark, extra sparkle, border, bevel, or external glow in this standalone asset.
- Use 48 px transparent padding around the visible wordmark at the source export size; retain its aspect ratio for derivatives.
- Deliver an outlined SVG that requires no installed fonts, a transparent RGBA PNG, and a separate sand-background preview.
- Keep the source font and its OFL license under `brand/fonts/eagle-lake/`.
- If a tagline is added in a separate lockup, use "Your room, reimagined. Live it!" in Baumans Regular (400).

## Reproducible build and review

Generator: `asset-briefs/tools/build_wordmark.py`. It uses Pillow and fontTools; the local fontTools tooling is under `.tmp/wordmark-tools/`. Run from the repository root with `python asset-briefs/tools/build_wordmark.py`.

Outputs: `asset-briefs/outputs/wordmark/`. `wordmark-manifest.json` records the exact font hash, dimensions, palette, and renderer versions. Reuse the same font bytes and versions for repeat exports; do not ask a generative model to approximate this typography. Treat this treatment as a reviewable design variant until approved.
