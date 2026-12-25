# Brief: RoomCove animation layer package

Status: assets created locally under `asset-briefs/outputs/animation/layers/`; ready for visual review. Prerequisite for [brand-animation.md](brand-animation.md). Follow [production-standards.md](production-standards.md).

## Source and registration

Use the current room mark and the outlined wordmark/tagline specified in the shared standards. Do not extract text from the old supplied horizontal logo or regenerate fonts. The static destination is `asset-briefs/outputs/logo-variations/roomcove-logo-horizontal-tagline.png`, 2444 × 735.

Keep room-local layers on the same 504 × 592 transparent canvas in their original positions. Record the single transform from that canvas into the destination lockup. Wordmark and tagline paths retain their local coordinates and separate recorded destination transforms. Provide a final-frame composite for registration verification. Do not tightly crop separate room layers or recenter glyphs without recording their offsets.

## Layer inventory

| Layer/group | Requirement |
| --- | --- |
| Original room reference | Unmodified PNG, used as final appearance authority. |
| Room base without spark/glow | Reconstruct dark cove and floor illumination where necessary. Review restored areas; the flattened reference cannot reveal hidden surfaces. |
| Left/right wall masks | Preserve wall/side-face boundaries and their lower front thickness. |
| Upper rim/floor masks | Keep cream surfaces distinct from transparency. |
| Cove interior mask | Preserve arch silhouette and solid dark interior. |
| Isolated spark | Current four-point shape, correct source position; no baked rectangular glow. |
| Halo | Procedural amber/coral/teal effect, independently controllable and fading to alpha. |
| Room opening outlines | Trace outer silhouette, architectural seams, floor, rim, and arch. Use readable muted ink strokes; do not derive only an outer PNG edge. |
| Wordmark | Outlined paths, outline-state treatment, original colored fill, and reveal masks. Preserve the current central amber gradient. |
| Tagline glyphs | 27 visible glyphs, each independently animated. Record character, sentence index, baseline, final x/y, and original path transform. Spaces are layout positions, not visible layers. |

## Preparation direction

Extract silhouettes and masks against the actual current mark. Use an image editor for spark removal and restored shading when needed, retaining the original master untouched. Produce a reviewed unlit base before animation. Architectural masks may reveal the original colored PNG rather than repainting it, so gradients and texture remain exact.

Use the supplied Baumans SVG to separate glyph paths in sentence order, including duplicate letters and punctuation. Use the existing Eagle Lake paths for wordmark outlines and color reveal. Do not ask a model to render letters. Assemble a final static frame with the original room reference and supplied text assets to verify alignment.

## Deliverables and acceptance

Output folder: `asset-briefs/outputs/animation/layers/`. Deliver named transparent PNG layers/masks, vector outline/glyph groups, editable source, registration JSON, and a layer contact sheet on light/dark backgrounds.

Require no pale fringes, no omitted side faces, correct arch and spark boundaries, transparent counters, 27 mapped glyphs, and exact final target placement. Identify any reconstructed pixels explicitly. The final hold may use the original static lockup to guarantee the approved appearance; transition smoothly into it rather than visibly swapping mismatched artwork.
