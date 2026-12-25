# Brief: RoomCove brand animation — A Spark of Possibility

Brand standard: use RoomCove everywhere. Wordmark: [Eagle Lake](https://fonts.google.com/specimen/Eagle+Lake?preview.script=Latn), Regular (400). Tagline: [Baumans](https://fonts.google.com/specimen/Baumans?preview.script=Latn), Regular (400). Use the actual fonts; rebuild older reference lettering when needed. Favicons and app icons use the matching room-cube mark without text. See [brand guide](../../docs/brand.md).

## Concept

A short brand reveal in which the AI spark brings an unfinished room to life, turning scattered letters into a meaningful message and gradually filling the brand with color.

- Duration: approximately 13 seconds, including a 2.5-second final hold.
- Style: warm, polished, and gently playful, with a calm, confident finish.
- Composition: fixed camera; room icon on the left, wordmark on the right, and tagline beneath the wordmark. Preserve the supplied reference's proportions and spacing.
- Brand name: RoomCove. Rebuild the supplied reference's lettering in Eagle Lake Regular (400); set the tagline in Baumans Regular (400). Preserve those letterforms through outlines, character motion, and the final color reveal.
- Exact tagline: "Your room, reimagined. Live it!"
- Audio: silent; the complete story must communicate visually.

## Transparent source assets and canvas

Use transparent SVGs or high-resolution transparent PNGs for the logo, wordmark, and spark. Prefer separate vector layers for the room surfaces, cove, spark, wordmark, and individual tagline characters. Use the approved geometry referenced in `logo-suite-cube.md`.

Animate on a fully transparent canvas. Do not include the reference image's ivory background, a baked-in backdrop, or a rectangular image boundary. Preserve alpha transparency around the outlines, moving letters, color fills, shadows, and spark halo. Gradients, cream-colored room surfaces, and the dark cove are part of the logo artwork and should remain visible.

The final frame must match the approved logo lockup while retaining a transparent background.

## Timed screenplay

| Time | Scene | Action and animation direction |
| --- | --- | --- |
| 0:00–0:01.5 | An unfinished possibility | The room icon and wordmark fade into view as clean, muted charcoal outlines. Their interiors remain largely unfilled, creating an incomplete but clearly readable identity. Faint shading within the cove suggests depth. No spark or tagline is visible. |
| 0:01.5–0:03.0 | The spark awakens | A tiny amber light appears deep within the center of the cove. It gradually brightens and resolves into the four-point spark. A subtle scale-up and fade-in make it appear to emerge from inside the room, reaching the size and position shown in the reference. A soft glow briefly illuminates the surrounding arch. |
| 0:03.0–0:04.2 | A playful release | The spark makes one quick, graceful spin, followed by two small shakes that ease to a stop. Individual letters and punctuation marks spill from it in staggered bursts. They travel outward along curved paths toward the space beneath the wordmark, then tumble downward. |
| 0:04.2–0:06.0 | Ideas looking for order | The characters land beneath the wordmark with small, cushioned bounces. They form a loose, scrambled line with uneven spacing, mixed rotations, and incorrect letter order. A few letters slide, swap places, or attempt to stand upright, but the message remains unreadable. Keep movement contained and the composition clean. |
| 0:06.0–0:07.0 | Intelligence takes shape | The spark steadies and brightens. A soft gradient halo blooms around it, blending amber and coral with a subtle teal edge. One gentle pulse expands across the room icon toward the scattered characters. As it reaches them, the letters pause, lift slightly, and begin to align. |
| 0:07.0–0:10.5 | Everything finds its place | Guided by the halo, characters glide along smooth paths into their correct positions. Rotation, baseline, spacing, and punctuation resolve into "Your room, reimagined. Live it!" At the same time, color grows outward from the cove: terracotta spreads across the left wall, teal across the right, and warm cream fills the floor and upper edges. The wordmark gradually fills with deep ink. |
| 0:10.5–0:13.0 | The complete identity | Settle into the finished logo composition. The halo recedes to the spark's warm local glow. Hold the fully colored icon, solid wordmark, and readable tagline for approximately 2.5 seconds. End on a clean, still brand frame with full background transparency. |

## Color reveal direction

Make the color feel as though it is illuminating the room from within. Use soft moving masks and subtle gradients that follow the icon's architectural surfaces. Let the fills progressively gain saturation and depth while the temporary outlines blend into the finished artwork.

Carry the effect into the wordmark with a gentle left-to-right fill, loosely following the expanding light. The tagline reaches its final slate color as the last characters settle. Avoid abrupt color switches or a single flat opacity fade for the entire lockup.

Use the approved logo palette:

- Left wall: terracotta gradient, #E0825F to #C0604A.
- Right wall: teal gradient, #4C8A94 to #2E5560.
- Floor and rim: sand gradient, #F7F0E2 to #EADDC4.
- Cove: deep teal to ink, #2A4F5A to #1F2A33.
- Spark: amber, #F2A65A, with a soft gradient halo during activation.
- Wordmark: ink, #1F2A33.
- Tagline: slate, #6B7780.

## Letter choreography

Use only the letters and punctuation required for the final tagline. Choreograph the apparent randomness: give every character a defined landing area and a smooth route to its final position. Keep the scrambled phase brief and allow the complete sentence to become fully readable before the final hold.

The motion transitions from playful tumbles to precise, assured alignment, expressing the spark's ability to turn possibilities into a coherent result. Avoid excessive bouncing, collisions, or stray characters outside the composition.

## Production and delivery

- Suggested master canvas: 2000 × 800 px, matching the existing horizontal lockup brief. Leave sufficient transparent padding for the halo and letter trajectories.
- Frame rate: 30 fps for the video master.
- Primary video: transparent WebM with alpha for web use; ProRes 4444 with alpha for editing and archival delivery.
- GIF: optimized transparent version for lightweight sharing. GIF supports binary transparency, so simplify or dither the soft halo as needed; it cannot reproduce the video's smooth alpha edges.
- Standard MP4 does not preserve alpha transparency. Supply one only if a separate background-composited version is requested.
- Supply a single-play version ending on the completed lockup. For the looping GIF, add a short fade from the final hold back to the opening outline state and allow for that transition beyond the main 13-second sequence.
- Include the editable source project and the final transparent still lockup.
- Verify the alpha edges and glow over both light and dark backgrounds before delivery.
