# RoomCove plan

Stage 1 plan doc for the Outskill AI Orchestrator hackathon, filled from the playbook template. Draft for review. Sources: [docs/plan/plan.md](../../docs/plan/plan.md), [docs/features/feature-plan.md](../../docs/features/feature-plan.md), [hackathon/submission/plan-and-build-prompt.md](../submission/plan-and-build-prompt.md), [DESIGN.md](../../DESIGN.md), [docs/product/brand.md](../../docs/product/brand.md).

## Product

AI Interior Makeover (from the playbook's list of 12), built as RoomCove.

## Who it is for

RoomCove is for anyone who has a room to change and a budget to keep:

- **Landlords and property managers** who want to stage a furnished unit before listing it or showing it to tenants.
- **Home sellers and agents** who want a room to look its best for viewings, without paying for a staging visit up front.
- **Renters and homeowners** who want to refresh a bedroom, kitchen or living room on a budget and see the result before they buy anything.
- **Designers and home stagers** who want quick, costed concept options to show clients.
- **Anyone who is unsure** what a room could become, and wants a clear plan instead of guesswork.

The shared need across all of them: seeing the room as it could be, with the cost of each change, before spending money.

## Their problem, in one line

They cannot picture what a room could become, and a wrong guess costs real money.

## 3 supporting points

1. **How often:** every time a room is listed, staged, or redesigned.
2. **What it costs them:** a staging visit or a wrong purchase before they know the cost.
3. **What they do today:** guess from listings, or ask a friend or a staging company for a quote.

## The one thing it must do

Show a costed redesign of the same room that stays within the budget.

## 1 core feature

Photo to redesign. One room photo, a budget and a few answers go in. Out come a room brief, three costed options (Quick refresh, Balanced, Full budget), a redesigned image of the picked option, and the list of changes with the total.

## 2 small features

1. **Before/after slider:** compare the original and the redesign on one screen (touch, mouse and keyboard).
2. **Voice entry:** the visitor speaks the room details once and checks the filled fields.

## Where AI does the work

- Reads the photo and writes the room brief.
- Writes the three options and ranks the changes.
- Draws the redesigned image: same room, walls, windows and doors kept in place.
- Code checks what the AI writes: adds costs in cents, keeps each option within budget, rejects photos that are not an indoor room.

## Assets to use

Using the brand so the product and the submission match. All names and colours come from the brand files, not from memory.

| Use | Asset |
| --- | --- |
| Wordmark and tagline lockup | `asset-briefs/outputs/logo-variations/roomcove-logo-horizontal-tagline.svg` (outlined text) |
| Room mark, icons, favicon | `assets/marks/roomcove-logomark.png` |
| Brand reveal, opening frame | `asset-briefs/outputs/animation/roomcove-brand-reveal.gif` |
| Demo video B-roll (rooms) | `roomcove-spark-rooms-v1.mp4` (repo root) |
| Colours and gradients | `brand/tokens.css`, `DESIGN.md` |
| Presentation layout | `brand/slides-theme.md` |
| Email header (if used) | `brand/email-template.html` with the horizontal lockup PNG |

Fonts: **Eagle Lake** (wordmark only), **Baumans** (tagline only), **Inter** (all body and UI copy). Do not substitute fonts or fake bold.

Palette: Ink #1F2A33, Sand #F3EDE4, Terracotta #C9735A, Teal #3A6F79, Amber #F2A65A (one amber accent per view), Slate #6B7780.

## Screens to show in the demo

Room photo, budget and answers, room brief, three options, redesigned image with the before/after slider, and a phone run start to end. The Loom follows the playbook order: who it is for (30 sec), core feature and the two small ones (2 to 3 min), what comes next (30 sec).

## Similar products (to capture)

Two or three apps or sites to screenshot with GoFullPage and paste into this doc. Not yet captured. Candidates to look at: room-planning and virtual-staging tools. Note what to copy and what to avoid.

## Build prompt

The build prompt used for the submitted app is in [hackathon/submission/plan-and-build-prompt.md](../submission/plan-and-build-prompt.md). Paste it here when the plan is final, so this doc ends in the build prompt as the playbook requires.

## Checklist before Stage 2

- [ ] Similar-product screenshots pasted in
- [ ] Problem and users agreed
- [ ] Assets above confirmed as the ones to use
- [ ] Build prompt pasted at the end
