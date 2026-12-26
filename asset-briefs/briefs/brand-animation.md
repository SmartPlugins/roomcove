# Brief: RoomCove brand animation — A Spark of Possibility

Status: assets created locally under `asset-briefs/outputs/animation/`; ready for visual review. Follow [production-standards.md](production-standards.md) and prepare [animation-layers.md](animation-layers.md) first. This supersedes the archived screenplay and earlier extraction prompt.

## Concept and master

The spark brings an unfinished room to life, releasing scattered tagline letters, organizing them, and restoring the brand's colors. Warm, polished, gently playful; fixed camera and silent playback.

- Master canvas: 2444 × 735, transparent, matching the current horizontal lockup with tagline.
- Duration: 13 seconds at 30 fps, 390 frames. Final hold: 2.5 seconds / 75 frames.
- End-frame authority: `asset-briefs/outputs/logo-variations/roomcove-logo-horizontal-tagline.png`.
- Use the current room mark, Eagle Lake wordmark, and Baumans tagline. Final wordmark has terracotta/teal gradients and the 44% central amber treatment; tagline is slate #6B7780.
- All moving glyphs stay within the canvas. Preserve the static mark/text placement; keep the halo contained and softly faded before the canvas edge.

## Timed screenplay

| Time | Beat | Screen action |
| --- | --- | --- |
| 0:00–0:01.5 | Unfinished possibility | Fade in clearly readable muted ink outlines of the room architecture and Eagle Lake wordmark. Keep fills absent or faint; the cove has slight depth shading. No spark or tagline. |
| 0:01.5–0:03.0 | Spark awakens | Amber light fades in at the cove center, resolving into the current four-point spark. Scale and opacity suggest emergence from within. Reach its exact final size/position; gently light the arch. |
| 0:03.0–0:04.2 | Release | One quick graceful spin followed by two small damped shakes. Release the 27 tagline glyphs in staggered bursts toward the area beneath the wordmark. Use curved trajectories and modest individual rotation. |
| 0:04.2–0:06.0 | Ideas seeking order | Glyphs land with cushioned bounces, forming a contained scrambled line with uneven positions and rotations. A few slide or swap places; no readable sentence yet. No glyph is lost or duplicated. |
| 0:06.0–0:07.0 | Organizing pulse | Spark steadies; an amber/coral halo with a restrained teal edge grows and pulses toward the text. Glyphs pause, lift slightly, and begin to align as the pulse arrives. |
| 0:07.0–0:10.5 | Everything finds its place | Glyphs follow smooth nonchaotic paths to the exact final sentence and spacing. Reveal room color outward from the cove using architectural masks. Fill the wordmark progressively with its original terracotta/teal and central amber gradients. Settle the tagline into slate. |
| 0:10.5–0:13.0 | Complete identity | Hold the exact final static composition, fully readable. The broad halo recedes to the room's original local glow. Keep the wordmark's approved amber wash. No further motion during the final hold. |

## Motion and light direction

For a future Hyperframes derivative, follow [hyperframes-effects.md](hyperframes-effects.md), the project `DESIGN.md`, and `docs/tech/hyperframes.md`. The project-local skills and effect plan are available; the current animation was not rendered with Hyperframes.

Use eased acceleration, controlled rotations, small landings, and a decisive settling action. Keep the cove spark identifiable during its spin. Apparent randomness is authored: use fixed seed 20261225 when generating trajectories, then retain approved keyframes. The seed does not replace recording the actual paths and renderer settings.

Reveal color with soft masks following wall, rim, floor, cove, and letter surfaces. Avoid a single global fade or abrupt paint switches. Glow fades to alpha, never to an opaque box. Do not add external music, voiceover, extra copy, new icons, or unrelated particles.

## Production direction

Assemble existing artwork with the prepared masks and glyph paths in a timeline-based animation workflow. Preserve final geometry and text rather than asking a video model to reproduce the typography. Render a low-resolution timing preview first, then the alpha master. Keep the final 75 frames identical to the approved static lockup at the same dimensions and color interpretation. If the reference changes later, update the animation source and end-frame comparison together.

## Deliverables

Output folder: `asset-briefs/outputs/animation/`.

- `roomcove-brand-reveal.webm`: transparent single-play web version, 13 seconds, 30 fps; verify alpha in the target player.
- Lossless RGBA PNG frame sequence as the portable master; provide ProRes 4444 with alpha as an editing convenience when the encoder is available.
- `roomcove-brand-reveal.gif`: looping derivative, 1222 × 368, 15 fps. Keep the full 13-second narrative and add a 0.5-second fade/reset beyond it. Fit proportionally with transparent padding, without stretching. GIF's binary transparency requires a separately reviewed halo treatment; never claim it matches smooth video alpha.
- Static transparent poster/end frame, storyboard contact sheet, light/dark compositing previews, editable project, layers, and manifest with frame count, alpha mode, keyframes/seed, fonts, source hashes, and encoder settings.
- Optional MP4 only as a clearly named sand-background preview; MP4 is not the transparent master.

## Acceptance

All seven beats present in order; readable outlines at the beginning; no initial tagline; recognizable spark emergence and shake; all 27 characters released then correctly arranged; no missing surfaces; smooth architectural color reveal; final Eagle Lake/Baumans lettering and gradients match the static target. Check frame counts, final-frame RGBA equality for the lossless master, 75-frame still hold, alpha on light/dark surfaces, and a nonjarring GIF reset. A failed alpha export must not be labeled transparent.

## Current web derivative: pacing and outline revision

The user requested shorter perceived pauses around spark emergence and letter spill, and slightly thicker initial room/wordmark outlines until color begins. `tools/build_reveal_v2.py` exports this revision to `outputs/animation/heart-loop-v2/`; the original master and `heart-loop-v1` remain available.

- Spark emergence starts at 0.85 seconds; release/spin starts near 2.1 seconds. Gentle deterministic seeking keeps scattered glyphs moving before organization. Color begins at 5.9 seconds and the exact static lockup resolves at 10.5 seconds.
- Room outline stroke increases from 2.4 to 3.2 source pixels; wordmark outline stroke increases from 13 to 18 source units. Original colored typography and geometry remain unchanged.
- Duration stays 13 seconds / 390 frames at 30 fps. The existing two finite i/heart turns after resolve remain, targeting the i in Live (sentence index 24). This derivative retains the user's earlier replacement of the master's final still hold.
- GIF uses a shared palette and 25 fps / 40 ms sampling. Its binary-alpha version shows the emerging spark through scale growth at full coverage; WebM keeps smooth opacity. Measured early stored holds are at most 280 ms, and every stored frame during letter spill/organization before color is 40 ms.
- Decoded WebM alpha, all 27 glyphs, exact lossless resolve/final pixels, and GIF duration were checked. The package manifest and `qa/checks.json` record the checks. Web asset sync selects this WebM; GIF remains a portable review/presentation derivative.
