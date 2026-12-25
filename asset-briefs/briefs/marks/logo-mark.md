# Brief: RoomCove exact reference logo mark

## Goal and authoritative source

Reproduce the supplied room-and-spark mark exactly, without omissions or reinterpretation. This deliverable is the mark alone: no wordmark or tagline.

The current authoritative artwork is the [transparent source PNG](../../../assets/marks/roomcove-logomark.png). It replaces the earlier cut PNG. Use this current file directly for an exact reproduction. Do not send it through a generative tool when an unchanged copy is the required result.

- Canonical file: `assets/marks/roomcove-logomark.png`, relative to the repository root.
- Canvas: 504 × 592 pixels; RGBA with genuine alpha transparency.
- SHA-256 of the canonical file: `8c3d7c8d0a4475083e86d8c8c2686e555b1f1dca6bc491d2fbff9acc6ec736d7`.
- Secondary asset: `assets/roomcove-logo-600x600.png`, a separate square layout; do not substitute it for the tightly framed source.
- The canonical PNG controls shape, proportions, colors, texture, shading, glow, and framing. Written measurements below are orientation aids, not replacement geometry.
- The [archived SVG](../../../TMP/brand/logo-cube.svg) is an approximation, not the geometric authority for this exact-match task.

## Required visual inventory

1. **Overall silhouette:** a tall hexagonal, isometric room enclosure, viewed straight toward its rear corner. The top and bottom vertices share a vertical centerline. The left and right outer sides are vertical; the upper and lower diagonal edges form the complete six-sided silhouette. Preserve its tightly framed placement and original aspect ratio.
2. **Upper rim:** two warm cream/sand diagonal bands meet at the top apex. They form the thickness of the room's upper edges, running down-left and down-right. Preserve the visible thickness, joints, soft shading, and warm surface texture.
3. **Left wall:** a broad terracotta/coral plane, with warmer light near its upper interior and deeper tones toward its lower and outer edges. Retain the narrow darker outer left face and its connection into the lower-left front edge.
4. **Right wall:** a broad teal plane, with lighter blue-teal toward the upper area and deeper teal toward the lower/right area. Retain the narrow outer right face and the lower-right front edge.
5. **Rear wall junction:** the terracotta and teal planes meet on the central vertical axis above the arch. Preserve this seam and the exact relationship between seam, apex, arch, and floor point.
6. **Arched cove:** a tall, dark, rounded opening centered on the rear corner, with a semicircular top and straight vertical sides. Its interior is deep ink/teal, with a warm amber illumination below the spark. This is a visible shaded surface, not a transparent hole. The lower portion meets the rising rear point of the floor.
7. **Spark:** one amber/gold four-point sparkle, centered horizontally within the arch, above the floor's rear point. Use concave curved sides and pointed tips. The top and bottom tips are longer than the left and right tips. Preserve the reference silhouette, solid luminous center, scale, and placement; do not replace it with a five-point star, plus sign, or multiple sparkles.
8. **Glow:** a soft, localized amber bloom within the cove, extending downward toward the floor. Preserve the source's intensity, falloff, and lighting relationships. It must remain subordinate to the spark's crisp silhouette.
9. **Floor:** a cream/sand diamond-shaped plane whose rear point rises into the cove and whose front point meets the bottom central wall joint. Preserve its four corners, warm central illumination, soft reflected amber light, and faint translucent-looking vertical light bands. These bands are lighting within the artwork, not missing pixels or extra walls.
10. **Lower edge thickness:** the front-left diagonal face is terracotta; the front-right diagonal face is teal. They meet at the bottom center with a crisp vertical joint. Keep these faces distinct from the cream floor.
11. **Finish:** soft gradients, subtle fine texture, dimensional surface shading, clean antialiased silhouette, and crisp planar boundaries. Preserve the existing finish without adding outlines, exaggerated bevels, gloss, or photorealistic materials.
12. **Background:** true alpha transparency outside the mark, including the empty regions around its sloping edges. The dark exterior shown by some viewers is not part of the artwork. Cream rim/floor and the dark cove remain opaque artwork with their original alpha values.

## Approximate registration landmarks

The following coordinates are historical orientation aids from the earlier cut image, not measured coordinates of the current mark. Preserve the current source pixels; measure its actual boundaries when preparing animation masks rather than redrawing from this table.

| Feature | Approximate location |
| --- | --- |
| Top apex | (252, 0) |
| Upper outer left/right corners | (0, 145), (503, 145) |
| Inner upper rear corner | (252, 47) |
| Inner upper left/right rim junctions | (41, 167), (463, 167) |
| Arch crown | (252, 150) |
| Arch left/right boundaries | x ≈ 167 and x ≈ 337 |
| Spark center | (252, 230) |
| Floor rear point | (252, 305) |
| Floor left/right corners | (41, 425), (463, 425) |
| Floor front point | (252, 547) |
| Bottom apex | (252, 591) |

## Copy-ready reconstruction prompt

Use the attached transparent RoomCove room-and-spark logo as the sole visual reference. Reproduce this mark exactly as supplied. Treat this as faithful reference reconstruction, not a redesign or a new interpretation.

Preserve the complete tall hexagonal silhouette; the cream upper rim; terracotta left wall and outer side; teal right wall and outer side; central rear seam; tall dark arched cove; single amber four-point curved sparkle; soft amber cove illumination; cream diamond floor with its original reflected light and subtle vertical light bands; and the terracotta/teal lower front edge thickness meeting at the bottom center. Preserve every joint, overlap, visible surface, perspective angle, gradient, texture, and lighting transition.

Match the reference's exact proportions and placement. Keep the spark at its original scale and height inside the arch. The dark cove and cream floor/rim are part of the solid artwork. Preserve their shading and opacity. Keep the original fine texture, soft dimensional gradients, and clean boundaries.

Output the mark alone at 504 × 592 pixels, in its original tightly framed position, with actual RGBA transparency outside its silhouette. Do not crop any edge, add padding, recenter, rotate, skew, stretch, or change the viewpoint. Do not add text, a wordmark, a tagline, extra stars, furniture, decorative particles, shadows outside the original silhouette, borders, watermarks, a background color, or a rendered checkerboard. Do not simplify or omit the upper rim, side thickness, arch, floor illumination, or lower front faces. Match the attached image rather than using approximate brand hex colors to repaint it.

If exact pixels are required, return an unchanged copy of the source asset through the file workflow. A generated reconstruction must be labeled as a candidate and compared with the source before approval; it must not replace the canonical master automatically.

## Idempotent production and export rules

Idempotence here means repeating an export with the same source and settings does not change the approved result. Prompt wording or a fixed seed alone cannot guarantee identical output from an image generator.

1. Pin the canonical source by the SHA-256 above. If it differs, stop the export and review the source instead of silently accepting a new master.
2. For the exact 504 × 592 deliverable, copy the canonical PNG unchanged. The output must have the same file checksum; do not resave, optimize, re-encode, resize, or recolor it.
3. For resized derivatives, always start from the canonical PNG, never from a previous derivative or generated output. Record target dimensions, padding, color handling, alpha handling, resize filter, tool/version, and output name. Keep those settings fixed for repeat exports.
4. Preserve aspect ratio and alpha. For square variants, scale proportionally and add explicit transparent padding; do not stretch the mark. Those variants are derivatives, not exact copies of this tightly framed image.
5. Keep the canonical file immutable. If the output already matches its required checksum, leave it unchanged. If an existing destination differs, preserve it for review before replacing it.
6. If reconstruction is unavoidable, save the prompt, exact reference file/checksum, provider/model/version, seed where supported, and all exposed settings. These records support repeat attempts but do not establish deterministic generation. Approve one master and derive future exports from that file.
7. Vector tracing is a separate reconstruction deliverable. Do not describe a traced SVG as pixel-identical unless its rasterized output has actually passed the required comparison.

## Acceptance and delivery

- Exact master deliverable: unchanged transparent PNG, 504 × 592, matching the canonical SHA-256.
- Confirm no missing surfaces or cropped pixels, no embedded background/checkerboard, and no unexpected glow outside the original silhouette.
- Inspect transparency on both light and dark backgrounds. Do not modify the source to compensate for a viewer's background color.
- For any reconstruction candidate, compare an aligned overlay and pixel difference against the source. Exact reproduction requires zero differing decoded RGBA pixels at native size; visual similarity alone does not qualify.
- Deliver derivatives separately with their export settings. Keep source and generated candidates clearly identified.

## Brand consistency for related assets

This mark contains no text. If a separate lockup is requested, use the exact brand name "RoomCove" in [Eagle Lake](https://fonts.google.com/specimen/Eagle+Lake?preview.script=Latn), Regular (400), and "Your room, reimagined. Live it!" in [Baumans](https://fonts.google.com/specimen/Baumans?preview.script=Latn), Regular (400). Typeset using the actual fonts. Favicons use this same room mark, with only separately approved small-size simplification. Follow the [brand guide](../../../docs/product/brand.md).
