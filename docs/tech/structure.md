# RoomCove Project Structure

```
ai-orchestrator/
├── web/                               # The RoomCove app (Next.js)
│   ├── app/                           # Pages, styles and the routes that save rooms
│   ├── components/                    # The room form and the hero background
│   ├── lib/                           # Form checks, photo handling, storage
│   │   └── ai/                        # AI providers and the image instruction
│   ├── scripts/                       # The image model test, and Show Room images
│   ├── tests/                         # Automated tests
│   ├── test-photos/                   # Room photos for the image test (not committed)
│   ├── .data/                         # Rooms saved on this computer (not committed)
│   ├── .env.local                     # Private keys (not committed)
│   └── .env.development.local         # Turns on sample results (not committed)
│
├── docs/                              # Project documentation (this file, plans, guides)
│   ├── README.md                      # Documentation index
│   ├── graphify.md                    # Graphify workflow
│   ├── architecture/
│   │   ├── architecture.md            # System design and flows
│   │   └── decisions.md               # Technical decisions and trade-offs
│   ├── features/
│   │   ├── phase-0.md                 # Phase 0, feature by feature
│   │   ├── design-brief.md            # What the image model is told
│   │   └── feature-plan.md            # Feature plan and build order
│   ├── plan/
│   │   ├── lovable-prompts-phase-0.md # Earlier Lovable prompts, for reference
│   │   ├── plan.md                    # Detailed product plan and test strategy
│   │   ├── lovable-build-prompt.md    # Earlier Lovable prompt, for reference
│   │   └── lovable-build-prompts.md   # Earlier Lovable prompts, for reference
│   ├── product/
│   │   ├── brand.md                   # Brand identity (updated)
│   │   └── usage.md                   # User flows and feature guide
│   └── tech/
│       ├── installation.md            # Setup and running
│       ├── structure.md               # Project folder organization (this file)
│       ├── image-model-test.md        # Which image model did best, and why
│       └── hyperframes.md             # Hyperframes motion authoring workflow
│
├── brand/                             # Brand identity assets and tokens
│   ├── tokens.css                     # CSS variables for colors, gradients, type
│   ├── fonts/                         # Google Fonts
│   │   └── eagle-lake/                # Eagle Lake (wordmark)
│   │       └── EagleLake-Regular.ttf
│   ├── slides-theme.md                # Presentation design guidelines
│   └── email-template.html            # Email template using brand colors
│
├── assets/                            # Brand marks and reference images
│   ├── marks/
│   │   └── roomcove-logomark.png      # Authoritative room-cube mark
│   └── roomcove-logo-600x600.png      # Social/web logo reference
│
├── asset-briefs/                      # Design specifications and outputs
│   ├── README.md                      # Asset management guide
│   ├── asset-status.md                # Checklist of all required assets
│   ├── briefs/                        # Active design briefs (follow these)
│   │   ├── marks/
│   │   │   ├── logo-mark.md           # Room-cube mark spec (authoritative)
│   │   │   ├── word-mark.md           # Wordmark spec (terracotta/teal/amber)
│   │   │   └── tagline-mark.md        # Tagline spec (Baumans)
│   │   ├── logo-variations.md         # Horizontal/stacked lockups
│   │   ├── production-standards.md    # Export and usage standards
│   │   ├── hero-image.md              # Landing page hero spec
│   │   ├── results-illustration.md    # Result screen illustration
│   │   ├── social-share-card.md       # Twitter, LinkedIn, etc.
│   │   ├── favicon.md                 # Favicon spec
│   │   ├── email-branding.md          # Email asset specs
│   │   ├── presentation-branding.md   # Slide deck guidelines
│   │   ├── animation-layers.md        # Layered animation assets
│   │   ├── brand-animation.md         # Brand reveal animation spec
│   │   └── hyperframes-effects.md     # Interactive effect specs
│   ├── outputs/                       # Finalized, production-ready assets
│   │   ├── README.md
│   │   ├── generation-record.md       # What was generated and when
│   │   ├── logo-variations/           # SVG lockups with text outlined
│   │   ├── wordmark/                  # Wordmark SVG/PNG variations
│   │   ├── tagline/                   # Tagline SVG/PNG variations
│   │   ├── social/                    # Social media card exports
│   │   ├── email/                     # Email-ready assets
│   │   └── presentations/
│
├── .agents/                           # Project-local Claude skills
│   ├── skills/
│   │   ├── hyperframes/               # HTML motion composition authoring
│   │   │   ├── SKILL.md               # Skill definition and usage
│   │   │   ├── house-style.md         # Style conventions for compositions
│   │   │   ├── data-in-motion.md      # Principles for animated data
│   │   │   ├── visual-styles.md       # Design system for animations
│   │   │   ├── palettes/              # Pre-made color palettes
│   │   │   ├── references/            # Motion, typography, effects reference
│   │   │   │   ├── motion-principles.md
│   │   │   │   ├── typography.md
│   │   │   │   ├── transitions/       # Catalog of transition effects
│   │   │   │   ├── audio-reactive.md
│   │   │   │   ├── captions.md
│   │   │   │   ├── tts.md
│   │   │   │   └── ...
│   │   │   ├── scripts/               # Helper scripts for animations
│   │   │   │   ├── animation-map.mjs
│   │   │   │   └── contrast-report.mjs
│   │   │   └── agents/                # Agent configuration
│   │   ├── gsap/                      # Motion and easing reference library
│   │   │   ├── SKILL.md
│   │   │   ├── references/
│   │   │   │   ├── effects.md         # GSAP effects catalog
│   │   │   │   └── ...
│   │   │   └── scripts/
│   │   ├── hyperframes-cli/           # Hyperframes validation & rendering CLI
│   │   │   ├── SKILL.md
│   │   │   └── agents/
│   │   ├── hyperframes-registry/      # Component discovery and wiring
│   │   │   ├── SKILL.md
│   │   │   ├── references/
│   │   │   ├── examples/
│   │   │   └── agents/
│   │   └── website-to-hyperframes/    # Website capture for video workflow
│   │       ├── SKILL.md
│   │       ├── references/
│   │       │   ├── step-1-capture.md
│   │       │   ├── step-2-design.md
│   │       │   └── ...
│   │       └── agents/
│   ├── README.md                      # Skills overview
│   └── agents/                        # OpenAI agent configs for each skill
│
├── hackathon/                         # Event notes, kept apart from the product
│   ├── notes/
│   │   ├── README.md                  # Index of this folder
│   │   └── hackathon-plan.md          # Everything specific to the event
│   └── pre-res/                       # Reference slides
│       ├── ProductIdeas.png
│       ├── ship-stages.png
│       ├── judge-criteria.png
│       └── submit-qualify.png
│
├── parked/                            # Ideas not pursued (e.g. Bill Splitter)
│   └── bill-splitter.md
│
├── README.md                          # Project overview (this file)
├── AGENTS.md                          # Claude agent instructions for this project
├── DESIGN.md                          # Brand and motion identity spec
└── .tmp/                              # Temporary/scratch (not committed)
    └── wordmark-tools/                # Utility scripts for typography work
```

## Directory responsibilities

| Folder | Purpose | Responsibility |
|---|---|---|
| `web/` | The app | All app code; see `web/README.md` |
| `docs/` | Project documentation | All docs are authoritative; keep up to date with code/design changes |
| `brand/` | Brand tokens and templates | CSS tokens, fonts, email templates; use `docs/product/brand.md` as source of truth |
| `assets/marks/` | Authoritative brand marks | `roomcove-logomark.png` is the source; rebuild other lockups from here |
| `asset-briefs/briefs/` | Active design specs | Use these when creating new assets; briefs take precedence over old examples |
| `asset-briefs/outputs/` | Production assets | Finalized, versioned exports ready for use in app, email, socials, slides |
| `.agents/skills/` | Reusable motion/video tools | Hyperframes for animations, GSAP for motion, registries for effect components |
| `hackathon/notes/` | Event notes | Anything specific to the event goes here, not in `docs/` |
| `parked/` | Archive | Ideas considered but not pursued; reference if revisiting alternatives |

## What NOT to put where

- **Don't put code in `asset-briefs/`** – design specs only
- **Don't put final assets in `briefs/`** – outputs go in `outputs/`
- **Don't edit `outputs/` manually** – regenerate from briefs and prompts
- **Don't use `TMP/brand/` SVGs for production** – they are approximations; use `assets/marks/` reference
- **Don't commit `.tmp/`** – temporary work only
- **Don't add new Markdown to `parked/` after project launch** – it's archive

## Key files to read first

1. **[docs/plan/plan.md](../plan/plan.md)** – product spec and test strategy
2. **[docs/features/phase-0.md](../features/phase-0.md)** – what to build first
3. **[docs/product/brand.md](../product/brand.md)** – visual identity and color palette
4. **[DESIGN.md](../../DESIGN.md)** – motion and animation spec
5. **[asset-briefs/asset-status.md](../../asset-briefs/asset-status.md)** – checklist of all assets needed

## Workflow

1. **New feature or asset?** Start with the relevant brief in `asset-briefs/briefs/`
2. **Brand questions?** Check `docs/product/brand.md` or `DESIGN.md`
3. **Motion work?** Use `.agents/skills/hyperframes/` or `.agents/skills/gsap/`
4. **Shared with team?** Export to `asset-briefs/outputs/` with a dated folder
5. **Updated something?** Reflect changes in the relevant doc (e.g., `docs/product/brand.md`, brief)

## Git considerations

- Commit all `docs/` and `asset-briefs/briefs/` changes
- Commit `brand/` tokens and templates
- Commit `.agents/skills/` (reusable tools)
- Do NOT commit `asset-briefs/outputs/` (versioning via dated folders in comments)
- Do NOT commit `web/.env.local`, `web/.data/` or `web/test-photos/` (keys and private photos)
- Do NOT commit `.tmp/` (temporary work)
- Do NOT commit design tool temp files or cache

## Historical brand archive

The approved 30-file branding cleanup is under [TMP/README.md](../../TMP/README.md), preserving original repository-relative paths. It contains earlier briefs and prompts, two approximate SVGs, and superseded wordmark/logo exports. See [the manifest](../../TMP/archive-manifest.json) for original paths, archived paths, byte sizes, and SHA-256 hashes. Active briefs, current deliverables, build tools, and original reference images remain in their existing locations.

Build tools may create new `previous/` folders when replacing future exports; those remain the first destination for new revisions under the production standards. The existing archived revisions are retained in TMP for historical review.
