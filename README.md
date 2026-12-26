![RoomCove Brand Reveal](asset-briefs/outputs/animation/roomcove-brand-reveal.gif)

# RoomCove

> **Your room, reimagined. Live it!**

Imagine seeing your room not as it is, but as it could be. The spark of an idea. The clarity of a plan. The confidence to move forward.

Upload a photo of any room, set a budget, and get back a photorealistic redesign plus a ranked, costed list of changes. All within your budget. No guessing. No overwhelm. Just the vision—and the path to make it real.

---

## ✨ The vision: From sketch to spark

The `RoomCove` brand animation tells a story in 13 seconds: **the moment a space transforms**.

It begins quietly, with an **unfinished identity**—just the outline, the structure, the potential. Then a spark appears: an **amber glow** at the moment of creation. This is the design spark, the instant when imagination becomes action. It represents the intersection of two worlds:

- **Warm terracotta** (left wall) – comfort, creativity, home
- **Cool teal** (right wall) – clarity, strategy, precision
- **Cream surfaces** catching the **amber light** – the moment of transformation

The motion unfolds slowly, deliberately, with restrained easing: soft landings, gentle builds, deliberate timing. No glitch effects. No excess. Just the calm revelation of a space—and an identity—fully realized.

By the final frame, **"RoomCove. Your room, reimagined. Live it!"** appears in full clarity. The wordmark glows with the same amber spark that ignited the vision. The room stands complete, ready, real.

**This is what we promise:** To help you see your room not as it is, but as it *could be*. To spark the imagination. To move from concept to plan to reality.

---

## 🎯 How the animation mirrors the product

The brand reveal animation is not just a logo animation—it's a **window into RoomCove's purpose**:

| Animation moment | Product equivalent |
|---|---|
| **Quiet unfinished outline** | Your room as it is now (the original photo upload) |
| **Amber spark ignites** | The moment AI begins the redesign (processing starts) |
| **Walls emerge in color** | The reimagined room appears (before/after reveal) |
| **Typography resolves** | The plan becomes clear (ranked changes list) |
| **Final calm lockup** | Your path forward is clear (your chosen option and its costs) |

The spark is the design moment—the exact point where inspiration meets budget, vision meets reality. It's not flashy or overwhelming. It's warm, deliberate, and human. Just like the experience of walking into a room and seeing it not as it is, but as it *could be*.

---

## 📚 Documentation

| | |
|---|---|
| [🏗️ Architecture](docs/architecture/architecture.md) | System design, components and flow |
| [📁 Structure](docs/tech/structure.md) | Project organization and responsibilities |
| [🚀 Getting started](docs/tech/installation.md) | Building and running the project |
| [🧠 Technical decisions](docs/architecture/decisions.md) | Trade-offs and design justifications |
| [📖 Usage guide](docs/product/usage.md) | Features, flows and user interactions |
| [🎨 Brand guide](docs/product/brand.md) | Colors, typography and visual identity |

---

## Quick start

1. **Upload a room photo** – any bedroom, kitchen, living room, etc.
2. **Set a budget** – in dollars, optionally pick a design style (Match my room by default, Scandinavian, Modern, Boho, Minimal, Traditional)
3. **Check the brief** – a short summary of your room and wishes that you can correct
4. **Pick an option** – three costed options (furniture, decor, paint), all within budget; untick anything you don't want
5. **Get a redesign** – AI generates a photorealistic version with walls, windows and doors preserved

Coming in Phase 2: **share the design** with a unique link that anyone can view.

## The problem

- **Landlords** want budget-friendly staging ideas before listing or accepting tenants
- **Home sellers** need to visualize staging to attract buyers
- **Enthusiasts and designers** want to explore styles and get cost estimates before committing
- **Everyone** struggles to picture what a room could become

## Core features

| Feature | Status | Notes |
|---|---|---|
| Photo upload & budget entry | Phase 0 | Built in `web/`, on your own computer only |
| AI room redesign | Phase 0 | Nano Banana 3, with walls and windows preserved |
| Three improvement options | Phase 0 | AI-generated ranked changes with cost estimates |
| Before/after slider | Phase 0 | Interactive comparison on result screen |
| Shareable plan link | Phase 2 | Unique URL per design, viewable by anyone |
| Voice design consultant | Phase 3 | Smallest AI for intake; n8n routes to app |
| AR furniture preview | Phase 3 | Model-viewer integration |

## Tech stack

- **Frontend & Backend:** Next.js, React and TypeScript, in `web/`
- **AI:** Nano Banana 3 creates the redesigned image, because it did best in the [first image test](docs/tech/image-model-test.md). FLUX.2 pro and FLUX Kontext pro can be chosen instead. A separate vision model reads the photo and writes the brief; 1min.AI is proposed for testing and is not yet confirmed. Both sit behind interfaces so they can be swapped. The app reaches both through 1min.AI for now. FLUX direct is optional until the account has credits.
- **Automation (Phase 3):** n8n (email, design storage, plan link delivery)
- **Voice Intake (Phase 3):** Smallest AI
- **Brand Motion:** Hyperframes + GSAP for animations
- **Hosting:** Vercel (planned), with a daily visitor credit cap

## Status checklist

- [ ] Plan written ✓
- [x] Landing page and room form built
- [x] Brief, options and result pages built, tried with sample results
- [ ] AI redesign working with real AI
- [ ] Tested with three real room photos
- [ ] Live link shared

## Project organization

See [docs/tech/structure.md](docs/tech/structure.md) for the full folder layout. Key files:

- `docs/features/phase-0.md` – the first version, feature by feature
- `docs/features/design-brief.md` – what the image model is told
- `web/README.md` – how to run and test the app
- `docs/plan/plan.md` – detailed product plan and test strategy
- `docs/product/brand.md` – brand identity, colors, typography
- `hackathon/notes/` – event notes

## Key decisions

- **Next.js on Vercel:** One codebase for pages and server code, with full control over design and AI providers
- **Wall preservation:** Constraint ensures "same room" feeling in AI output
- **Daily credit cap:** Prevents cost overruns; friendly UX when limit is reached
- **Hyperframes for brand motion:** Ensures pixel-perfect control and reproducibility
- **Shareable links (Phase 2):** Lets users collaborate and get feedback before committing to changes

---

For complete technical details, see [docs/plan/plan.md](docs/plan/plan.md) and [docs/features/phase-0.md](docs/features/phase-0.md).
