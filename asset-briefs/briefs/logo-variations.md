# Brief: RoomCove logo variations

## Goal

Create three consistent logo lockups from the existing room mark, wordmark, and tagline assets:

1. Room mark on the left, wordmark on the right, tagline below the wordmark.
2. Room mark on the left, wordmark on the right, no tagline.
3. Room mark above, wordmark centered below, no tagline.

This is a layout and export task. Assemble the existing artwork; preserve each component's shapes, colors, and effects. Include the production prompt in this document rather than creating a separate prompt file.

## Component references

All paths in this table are relative to the repository root. The linked briefs define each component; the layout rules in this document define their assembly.

| Component | Brief | Production source |
| --- | --- | --- |
| Room mark | [logo-mark.md](marks/logo-mark.md) | `assets/marks/roomcove-logomark.png` |
| Wordmark | [word-mark.md](marks/word-mark.md) | `asset-briefs/outputs/wordmark/roomcove-wordmark.svg` or matching transparent PNG |
| Tagline | [tagline-mark.md](marks/tagline-mark.md) | `asset-briefs/outputs/tagline/roomcove-tagline.svg` or matching transparent PNG |

The current room mark is the 504 × 592 RGBA artwork under `assets/marks/`, including its cream rim and floor, terracotta and teal walls, dark arch, amber sparkle, glow, surface shading, and texture. Its SHA-256 is `8c3d7c8d0a4475083e86d8c8c2686e555b1f1dca6bc491d2fbff9acc6ec736d7`. This current source replaces the earlier cut PNG referenced when the component brief was first written. Do not replace it with the approximate SVG from `brand/`.

The wordmark reads **RoomCove**, in Eagle Lake Regular (400), using actual outlined glyphs. Preserve both vertical wall-color gradients and the central elliptical amber treatment: #F2A65A, 44% peak opacity, 18% opacity at 55% of the radius, fading to zero at the edge. Retain the gradient's position at the m/C junction and its proportions within the original wordmark asset. Scale the complete wordmark, including its gradient, together; do not recalculate the glow from the combined lockup canvas.

The tagline reads **Your room, reimagined. Live it!**, in Baumans Regular (400), slate #6B7780. Preserve punctuation, casing, spaces, and letterforms. Keep it as one line in variation 1.

The component brief's prohibition on adding text to the standalone room mark does not prevent composing the separate text assets beside or below it here. Leave the original component files unchanged.

## Shared layout rules

- Measure **visible artwork bounds**, excluding standalone export padding. Include all visible letter flourishes and descenders. Do not align by font size, text-box height, or a padded PNG canvas.
- Define **H** as the visible room mark height. Use H = 592 px for the native reference export. Preserve the room mark's 504:592 aspect ratio.
- Preserve every component's aspect ratio. Position and scale components uniformly without stretching, skewing, rotating, or changing perspective.
- Use transparent outer padding of **0.12H** on all sides of the union of visible artwork bounds. This defines the minimum empty margin in the exported canvas.
- Keep the complete composition centered within its padded canvas. Derive canvas dimensions from the layout instead of forcing each variation into one shared aspect ratio.
- Use precise calculated placement for the initial masters. Any later optical adjustment must be recorded as a fixed offset and reused on every export.

## Variation 1 — Horizontal with tagline

Suggested basename: `roomcove-logo-horizontal-tagline`.

```text
                 RoomCove
 [room mark]     Your room, reimagined. Live it!
```

The diagram illustrates placement only; use the approved font and colors in production.

- Room mark sits on the left at height H.
- Place the wordmark to the right with a horizontal gap of **0.18H**, measured from the mark's rightmost visible edge to the wordmark's leftmost visible edge.
- Scale the wordmark to a visible height of **0.36H**. Its native glyph proportions determine its width W.
- Scale the tagline to a visible width of **0.84W**, preserving its aspect ratio.
- Left-align the tagline's visible left edge with the wordmark's visible left edge. Do not center it beneath the wordmark in this variation.
- Leave a vertical gap of **0.08H** between the wordmark's lowest visible point and the tagline's highest visible point.
- Vertically center the combined wordmark-and-tagline block against the room mark. The block's midpoint includes the gap and full visible tagline height.
- Preserve the wordmark as the dominant text; the tagline remains supporting information. The tagline must sit entirely beneath the wordmark, without overlapping the mark or letter flourishes.

## Variation 2 — Horizontal without tagline

Suggested basename: `roomcove-logo-horizontal`.

```text
 [room mark]     RoomCove
```

- Use the same mark height H, wordmark height **0.36H**, and horizontal gap **0.18H** as variation 1.
- Vertically center the wordmark's visible bounds against the room mark.
- Omit the tagline completely. Recalculate the wordmark's vertical position rather than retaining the raised position used in variation 1.
- Keep the same wordmark colors and central amber effect. Do not enlarge the wordmark to fill the removed tagline area.

## Variation 3 — Stacked without tagline

Suggested basename: `roomcove-logo-stacked`.

```text
       [room mark]

        RoomCove
```

- Place the room mark above the wordmark, centered on one vertical axis.
- Room mark height is H, retaining its original proportions.
- Scale the wordmark's visible width to **1.80 times the room mark's visible width**. Its height follows naturally from its aspect ratio.
- Leave a vertical gap of **0.12H** between the mark's lowest visible point and the wordmark's highest visible point.
- Center by visible bounds, including the R and final e flourishes, so the artwork remains inside the specified margins.
- Omit the tagline completely. Do not add another caption, frame, or background tile.

## Background and delivery

- Primary outputs: genuinely transparent RGBA PNGs, one per variation. Preserve transparency around the room silhouette and inside letter counters; never bake in a checkerboard.
- Supply each lockup as a self-contained SVG composition with outlined wordmark/tagline paths and the original room PNG embedded. Clearly identify these as mixed raster/vector SVGs, not fully vector reconstructions.
- Keep the raster room source at native resolution for the reference export. Larger exports are upscaled derivatives; do not describe them as higher-detail originals.
- Deliver separate sand #F3EDE4 previews and a comparison sheet showing all three variations. Preview backgrounds must not become part of the transparent production assets.
- Keep text and logo as separate groups in editable layout sources. Do not redraw or regenerate them during assembly.
- Output directory: `asset-briefs/outputs/logo-variations/`.

## Repeatable production

Use the same component bytes and record their SHA-256 hashes, tool/version, reference H, scaling, offsets, canvas dimensions, rounding rules, and output names in a manifest. Verify the room source against the current checksum above before export.

Calculate geometry at full precision, round final raster canvas dimensions upward to whole pixels, and retain fractional positioning for antialiased rendering. Pin the raster renderer and resize filter, and record them. Always start from the original component masters, not previous assembled exports. Repeating the same export must preserve the approved layout and appearance. Preserve a differing existing output for review before replacement.

## Copy-ready production prompt

Create exactly three RoomCove logo variations by assembling the supplied room mark, wordmark, and tagline assets. Follow the numeric layout specifications in this brief. Preserve the supplied mark's complete geometry, texture, lighting, and transparency. Use the supplied Eagle Lake RoomCove wordmark with its terracotta Room, teal Cove, and central amber gradient at 44% peak opacity. Use the supplied Baumans tagline, "Your room, reimagined. Live it!", in slate #6B7780 only in variation 1.

Variation 1: room mark left, wordmark right, tagline left-aligned beneath the wordmark, combined text block vertically centered against the mark. Variation 2: room mark left, wordmark right and vertically centered, no tagline. Variation 3: room mark above, wordmark centered beneath, no tagline. Keep all backgrounds truly transparent, preserve aspect ratios and clear margins, and export each variation as a separate asset. Add no new symbols, letterforms, glow effects, borders, or background graphics. Use layout software and the actual component masters for precise assembly; generative images are previews only and cannot establish exact typography or repeatable placement.

## Acceptance checks

- Exactly three variations, with the tagline present only in variation 1.
- Correct spelling, fonts, punctuation, palette, and the current 44% central wordmark gradient.
- Original room surfaces, spark, and glow intact; cream surfaces and dark cove remain visible artwork.
- Correct ratios, gaps, alignment, component aspect ratios, and full transparent padding.
- No clipped flourishes, descenders, glow, or mark edges; no duplicated standalone padding affecting alignment.
- Inspect all three on light and dark backgrounds. If the tagline becomes unreadable at a small display size, use variation 2 rather than altering the type or forcing a wrapped tagline.
- SVGs are self-contained, font-independent, and accurately labeled as containing a raster room mark.
