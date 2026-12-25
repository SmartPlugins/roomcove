# RoomCove asset production standards

These rules apply to all active briefs in this folder. Repository paths below are relative to the repository root.

## Sources and type

- Room mark: `assets/marks/roomcove-logomark.png`, 504 × 592 RGBA. SHA-256: `8c3d7c8d0a4475083e86d8c8c2686e555b1f1dca6bc491d2fbff9acc6ec736d7`. Keep this master unchanged.
- Wordmark: `asset-briefs/outputs/wordmark/roomcove-wordmark.svg`, using Eagle Lake Regular (400). Preserve native glyph geometry, terracotta/teal vertical gradients, and central amber warmth at 44% peak opacity, 18% at 55% radius, fading to zero. Scale the whole treatment together.
- Tagline: `asset-briefs/outputs/tagline/roomcove-tagline.svg`, using Baumans Regular (400), slate #6B7780. Exact text: "Your room, reimagined. Live it!"
- Assembled logos: current files under `asset-briefs/outputs/logo-variations/`, as specified by [logo-variations.md](logo-variations.md). Use these rather than the approximate SVG logos in `brand/`.
- Font files and licenses: `brand/fonts/`. Use actual fonts for typesetting, with outlined type in distributed SVGs. Inter is for supporting copy and UI.
- The [mark](marks/logo-mark.md), [wordmark](marks/word-mark.md), and [tagline](marks/tagline-mark.md) briefs define component appearance. This document defines common production rules.

## Palette and exports

Use ink #1F2A33, sand #F3EDE4, slate #6B7780, terracotta #C9735A, coral #E0825F, teal #3A6F79, and amber #F2A65A. Preserve reference gradients and texture inside the actual mark rather than repainting it from swatches.

Logo assets, animation layers, and results illustrations require true alpha transparency. Hero and social-card backgrounds are intentional compositions and may be opaque. Keep preview backgrounds separate from transparent deliverables. Check alpha on light and dark backgrounds; a rendered checkerboard is not alpha.

Keep actual brand artwork out of generative illustration passes. Generate illustration content where needed, then compose the original marks and typeset text in an editor. Save the exact prompt, reference hashes, provider/model/settings, and selected result. A fixed prompt or seed does not guarantee identical generation. Reuse approved masters for derivatives.

For every package, include editable sources and a manifest with source hashes, output sizes, color treatment, crop/placement, renderer/version, export settings, filenames, and output hashes. Generate from source masters; preserve differing older exports under `previous/`. Repeated deterministic exports with identical inputs/settings should match hashes. Document any manual adjustment.

Do not describe a raster-embedded SVG as fully vector. Keep font licenses with redistributed font files. Do not publish or install assets during the production stage unless separately requested.

## Production stages

1. Build source/layer package and inspect a still or storyboard.
2. Create the full-size artwork or timing preview.
3. Review identity, composition, text, transparency, and target-size readability.
4. Export the final package and update `asset-briefs/asset-status.md` with actual files and remaining limitations.

Each asset brief includes its own prompt or assembly direction; no new separate prompt document is needed.
