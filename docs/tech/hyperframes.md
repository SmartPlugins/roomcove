# Hyperframes integration for RoomCove

## Installed scope

Project-local copies of five skills are under `.agents/skills/`: Hyperframes authoring, GSAP, CLI, registry, and website-to-video. They come from the installed Hyperframes plugin version 0.1.2, with references/helpers preserved and a per-file checksum manifest.

This adds reusable agent guidance. It does not install a global CLI, change any existing animation export, or create a new render. The existing Python animation source remains the reproducible baseline.

Read [DESIGN.md](../../DESIGN.md), [brand.md](../product/brand.md), and the relevant active asset brief first. In particular:

- Keep Eagle Lake, Baumans, actual outlined glyphs, current room geometry, and the 44% central wordmark wash.
- Keep the 13-second reveal, transparent background, silent playback, and exact final 75-frame still hold.
- Use `opacity` rather than GSAP `autoAlpha` in captured compositions; the core Hyperframes visibility rule takes precedence over the generic GSAP preference.
- Skill examples for grain, extra backgrounds, generic type, and perpetual ambient motion do not override the approved brand reveal. Website-to-video narration/music steps apply only when required by a separate brief.

## Runtime verification

On 2026-12-25, npm metadata reported Hyperframes CLI **0.10.72**, requiring Node **>=22.19.0**. This version is distinct from the installed plugin/skill snapshot version 0.1.2.

No CLI dependency was added to the repository. A local Node version check could not run because the terminal helper reported `setup refresh had errors`. Therefore CLI lint, validate, inspect, and render have not been tested for this integration. The completed earlier animation checks do not establish Hyperframes runtime readiness.

For the first actual composition, verify Node/FFmpeg/browser availability, run the pinned CLI's `--help`, and scaffold with its supported `init --non-interactive` options. Check installed command help rather than assuming that all flags from the older skill snapshot still apply.

## Authoring workflow

1. Create a versioned composition project under `asset-briefs/motion/`, such as `roomcove-brand-reveal-v2/`, using Hyperframes init. Keep its media local to that project for portable compilation.
2. Use the current static lockup and layer registration to establish the final layout before adding motion. Prefer an inline SVG artboard for exact logo coordinates; avoid inventing a different layout from generic scene examples.
3. Import current source assets from `asset-briefs/outputs/animation/layers/`, current outlined text, and original mark. Preserve source hashes and documented reconstructed regions.
4. Build one paused timeline synchronously, with labels for the seven existing narrative beats. Register it under `window.__timelines[compositionId]` and provide all required composition/clip timing attributes.
5. Reuse recorded glyph paths and seed. Each property has one controlling timeline. Apply finite motion only; no wall-clock state, unseeded randomness, or autonomous CSS loops.
6. For an optional registry effect, inspect its source and dependencies before wiring it. Keep styling in the RoomCove palette and mark intended decorative overlap explicitly. A registry entry's existence is not a compatibility or quality test.
7. Run lint, validate, visual inspect, and the skill's animation-map helper if present/compatible. Review the opening, emergence, scatter, organizing pulse, reveal, and exact final hold.
8. Preview in the actual Studio project route returned by the CLI, then render a versioned WebM/MP4 as requested by the active task. Do not call a source `index.html` file the Studio preview URL.
9. Decode alpha and verify final frames against the static lockup before considering a new export ready for review. Pin dependency versions, fonts, runtime, browser/encoder, and export settings for repeatability; verify rather than assume byte-identical output.

Example commands, to run only after the CLI dependency/version and project path are established:

```powershell
rtk proxy npx hyperframes --help
rtk proxy npx hyperframes doctor
rtk proxy npx hyperframes lint
rtk proxy npx hyperframes validate
rtk proxy npx hyperframes inspect --at 0.9,2.6,3.7,5.2,6.7,8.6,11.8
```

## Effect selection

The recommended enhancement plan is in [hyperframes-effects.md](../../asset-briefs/briefs/hyperframes-effects.md). Native SVG/CSS/GSAP effects cover the most useful improvements without requiring a shader package.

The current [upstream registry manifest](https://raw.githubusercontent.com/heygen-com/hyperframes/main/registry/registry.json) lists candidate components including `svg-stroke-trace`, `svg-mask-reveal`, `shimmer-sweep`, `text-stagger`, `success-check`, and `grain-overlay`. These names were verified during discovery; none was installed or rendered here. Grain is a possible illustration-video treatment, not an addition to the exact logo mark.

Upstream project reference: [Hyperframes](https://github.com/heygen-com/hyperframes).
