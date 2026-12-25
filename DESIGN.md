# RoomCove visual and motion identity

## Style Prompt

Warm, architectural, softly dimensional, and gently playful. Terracotta and teal define the room's two sides; cream surfaces catch warm amber light from the arched cove. Keep exact current logo geometry, gradients, and texture. Motion begins with a quiet unfinished identity, builds around the spark, and resolves into a calm, completely readable brand lockup. Use transparent surroundings for brand-mark animations; sand backgrounds belong to explicitly composited previews and marketing layouts.

## Colors

| Role | Color |
| --- | --- |
| Ink / outlines / dark cove | #1F2A33 |
| Sand / preview background | #F3EDE4 |
| Terracotta / coral left wall | #C9735A / #E0825F |
| Teal right wall | #3A6F79 |
| Amber spark / organizing light | #F2A65A |
| Slate tagline / supporting text | #6B7780 |

Existing source gradients remain authoritative: left wall #E0825F to #C0604A; right wall #4C8A94 to #2E5560; cream rim/floor #F7F0E2 to #EADDC4. Preserve source pixels in the room mark rather than repainting it from swatches.

## Typography

- Wordmark: exact text **RoomCove**, Eagle Lake Regular (400), using actual font outlines.
- Tagline: exact text **Your room, reimagined. Live it!**, Baumans Regular (400), slate #6B7780.
- Supporting UI and template copy: Inter, as already established in the brand guide.
- Existing wordmark gradients and amber wash are explicit user direction: 44% peak amber opacity at the m/C junction, 18% at 55% radius, then zero. Clip the effect inside the glyphs and scale it with the wordmark.
- These user-selected type roles and weights override generic font bans, heavy-weight defaults, and font-pairing suggestions in vendored skills. Do not substitute fonts or synthesize bold.

## Motion rules

- Use a seekable, paused GSAP timeline registered synchronously for Hyperframes compositions.
- Author the final arrangement first; preserve the current native 2444 × 735 end-frame composition for the brand reveal.
- Use restrained eased motion: soft emergence, one spark turn and two damped shakes, small cushioned glyph landings, deliberate ordering, and a gradual architectural color reveal.
- Apparent randomness uses a recorded seed (20261225 for the reveal) and fixed paths; never use unseeded or wall-clock-driven motion.
- Exactly 27 visible tagline glyphs: 24 letters and 3 punctuation marks. Preserve spaces through layout targets.
- Keep glow inside the canvas, fade it to alpha, and confine any shimmer to the letter shapes. No moving effect remains during the final 75-frame hold at 30 fps.
- Keep video silent. The transparent WebM is the primary web output; GIF uses a separately reviewed binary-alpha treatment.
- For reduced-motion integration, offer the static poster; no automatic motion is required to read the identity.

## What NOT to Do

- Do not introduce neon palettes, glitch effects, lens distortion, logo extrusion, extra sparkles, new background graphics, or a camera move in the fixed brand reveal.
- Do not turn the cream floor or dark arch into transparent holes, or bake a background/checkerboard into alpha assets.
- Do not animate font weight, letter spacing, or letter shapes in ways that change the approved wordmark/tagline.
- Do not regenerate or restyle brand typography with an image/video model.
- Do not use infinite repeats, autonomous CSS animations, media playback calls, or asynchronous timeline construction in captured compositions.
- Do not use a shimmer, floating particles, grain, or breathing glow during the exact final still hold.

## Authoritative references

- `docs/product/brand.md` and `asset-briefs/briefs/production-standards.md`.
- `assets/marks/roomcove-logomark.png` and current outlined SVGs under `asset-briefs/outputs/wordmark/` and `asset-briefs/outputs/tagline/`.
- `asset-briefs/briefs/logo-variations.md` and `asset-briefs/briefs/brand-animation.md`.
- `asset-briefs/briefs/hyperframes-effects.md` for proposed motion enhancements.
