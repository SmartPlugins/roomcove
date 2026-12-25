# Brief: RoomCove Hyperframes motion enhancements

Status: effect feasibility and implementation direction prepared; no new composition or render created. The project-local skills are installed. This document extends [brand-animation.md](brand-animation.md) and follows [production-standards.md](production-standards.md) and the root `DESIGN.md`.

## Why use Hyperframes here

The current reveal already has separate room masks, wordmark outlines, a halo, a spark, 27 glyphs, fixed landing positions, and an exact final lockup. These map naturally to a seekable HTML/SVG composition with a GSAP timeline. Hyperframes can provide editable timing, reusable effect components, composition checks, and video rendering. The proposed benefit is finer control and iteration; no quality or compatibility improvement is claimed until a derivative has been rendered and compared.

## Proposed reveal enhancements

| Beat | Proposed effect | Technique / candidate | Constraints |
| --- | --- | --- | --- |
| 0.2–1.5 s: outlines | Draw architectural seams and wordmark contours progressively, then hold them readable. | Native SVG stroke-dash animation; inspect `svg-stroke-trace` as a candidate. | Preserve original letter paths; no handwriting font or changed geometry. Start slightly after zero. |
| 1.5–3.0 s: emergence | Add depth through a small scale-and-opacity emergence with a localized amber bloom. | GSAP scale/opacity with varied restrained easing; independent halo layer. | Land on the source spark's exact size and position; no extra star or camera movement. |
| 3.0–4.2 s: release | Give the single spin and two shakes more deliberate acceleration and damping. | Explicit finite rotation keyframes, followed by small damped offsets. | No autonomous repeat, large elastic wobble, or distorted sparkle. |
| 3.04–6.0 s: scattered letters | Improve arcs, rotation, and cushioned landings with staggered per-glyph timing. | Native GSAP keyframes from the recorded seed and registration. | Use exactly the 27 provided glyphs. A text-stagger snippet is a pattern reference, not permission to replace the type. |
| 6.0–7.0 s: organizing pulse | Synchronize a soft expanding amber/coral/teal pulse with the glyphs pausing and lifting. | Masked SVG/CSS radial halo controlled by the timeline. | Halo fades to alpha before canvas edges; keep the actual logo readable. |
| 7.0–10.5 s: resolve | Let letters settle decisively with a very small overshoot, while room/wordmark color travels through the masks. | Sequential glyph transforms and a masked SVG reveal; inspect `svg-mask-reveal`. | Keep all final spacing and original gradient fills. Do not animate weight/tracking or tint the final artwork. |
| 9.8–10.4 s: optional polish | A single low-opacity light sweep contained within the wordmark. | Inspect `shimmer-sweep`, adapted to an SVG glyph clip. | Optional and restrained; finish before 10.5 s. No glitter, extra sparkle, or permanent hue change. |
| 10.5–13.0 s: final identity | Hold the original still frame without any remaining animation. | Exact reference end-frame layer, aligned before the handoff. | All 75 final lossless frames must match; no breathing, shimmer, or particles. |

## Recommended first derivative

Create a versioned 13-second enhancement using outline drawing, improved spark/glyph easing, coordinated pulse, and masked color reveal. Keep the optional shimmer isolated so it can be compared on/off. Use the current master dimensions (2444 × 735), existing seed (20261225), actual font outlines, and exact static end frame. Do not replace the current export while testing the derivative.

The existing one-scene reveal does not need decorative inter-scene shader transitions. For later multi-scene videos, read the transitions skill reference and use transitions to carry visible outgoing content into the next scene rather than fading the scene empty first.

## Opportunities for the other assets

| Asset | Suitable motion | Preparation needed |
| --- | --- | --- |
| Website hero video | Gentle 2–3% illustration pan/zoom and an authored diagonal reveal. | The current hero is flattened artwork. True independent sketch/render wipes or parallax require separately aligned source layers; do not pretend these are already available. Keep live copy separate. |
| Social card video | Short 4–6 second logo/text entrance, then a restrained thumbnail reveal. | Assemble actual logo/type assets and thumbnail into a new composition. Keep sufficient reading time. |
| Saved-plan confirmation | A short card entrance and one completion-tick draw. | Trace or isolate the tick as a reviewed illustration derivative; inspect `success-check` for its motion pattern. |
| Product/tutorial videos | Consistent title entrances, scene transitions, and captions when a separate script/audio is provided. | Use the website-to-video workflow only when website capture is requested. Current brand reveal remains silent. |
| Favicons / email header | Keep the existing static exports. | Motion is optional in other formats, not a replacement for reliable static icons or email images. |

## Registry and implementation limits

Candidate names were verified in the [current registry manifest](https://raw.githubusercontent.com/heygen-com/hyperframes/main/registry/registry.json). Their implementation, dependencies, transparency, and timeline behavior still need inspection. No candidate component or shader package has been installed or tested in a composition. Use native GSAP/SVG where simpler; install only effects that add a clear visual benefit.

Keep the composition single-source and deterministic: paused registered timeline, synchronous construction, finite repeats, seeded positions, opacity instead of visibility changes, and no media playback calls. The core Hyperframes rules take precedence over conflicting generic GSAP examples.

## Review and delivery checks

Before rendering, pass the pinned CLI's lint, validate, and inspect checks, then review animation-map findings. Record any justified decorative overlaps. After rendering, compare the new and existing versions at the seven storyboard beats, verify typography and glyph count, decode alpha on light/dark surfaces, and compare the final 75 lossless frames to the original lockup. Native editable source, pinned dependencies, source hashes, and render settings accompany any derivative.

Skills were added in this stage; effects remain proposed. Runtime setup and a new render are the next implementation stage.
