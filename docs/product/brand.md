# RoomCove brand (updated)

## 🎬 Design narrative: The spark

RoomCove's brand identity tells a story in every frame: **the moment a space transforms**.

The room-cube mark shows a space viewed from a corner—two walls (warm terracotta and cool teal) defining a space, a sand floor grounding it, and a single **amber spark** at the heart. That spark is the design moment: when imagination meets budget, when possibility becomes plan.

The wordmark "RoomCove" carries that spark in its color:
- **"Room"** in warm terracotta (creativity, warmth, home)
- **"Cove"** in cool teal (clarity, structure, strategy)
- **Amber glow** at the junction (the spark, the transformation)

The tagline **"Your room, reimagined. Live it!"** completes the promise: not just vision, but action. Not just inspiration, but a real plan you can execute.

**Motion principle:** The brand reveal animation embodies this narrative. It begins with an unfinished outline, builds slowly around the amber spark, and resolves into a calm, complete identity. No excess. No glitch effects. Just the deliberate, human moment of seeing a room not as it is, but as it *could be*.

---

This replaces the earlier brand guide. The authoritative room mark is `assets/marks/roomcove-logomark.png`; follow `asset-briefs/briefs/marks/logo-mark.md` for exact reproduction. Current assembled lockups are under `asset-briefs/outputs/logo-variations/`. The archived SVGs in `TMP/brand/` are approximations and must not override the reference geometry.

## Name
RoomCove. Use this exact spelling and casing everywhere: product copy, documents, filenames for new assets, accessibility labels, and logo artwork.

## Brand typography and asset consistency
- Wordmark: "RoomCove" in [Eagle Lake](https://fonts.google.com/specimen/Eagle+Lake?preview.script=Latn), Regular (400). Use the actual font, with optical spacing; do not substitute or synthesize a bold weight.
- Tagline: "Your room, reimagined. Live it!" in [Baumans](https://fonts.google.com/specimen/Baumans?preview.script=Latn), Regular (400), wherever this tagline appears, including social cards, slides, emails, and animation.
- Body copy and general UI can continue using Inter. Eagle Lake is for the wordmark; Baumans is for the tagline.
- Apply these rules to every new logo lockup, animation, cutout, social asset, presentation, and email. Favicons and app icons use the same room-cube mark and palette without text.
- Older reference images establish the room geometry and colors only. Rebuild their lettering with the approved fonts and the RoomCove spelling before using them as final assets.
- Keep editable text in source files. Load the actual fonts before layout, then outline text in distributed SVGs or render it into PNG/video exports so recipient font availability cannot change the artwork.
- Current colored wordmark: terracotta/coral "Room", teal "Cove", and an elliptical amber wash centered at the m/C junction, 44% peak opacity, 18% at 55% radius, fading to zero. See `asset-briefs/briefs/marks/word-mark.md`. Scale the complete wordmark treatment together in derived assets.

## Tagline
Your room, reimagined. Live it!

Hook: Imagine the possibilities. Bring your ideas to life.

## Logo
- `asset-briefs/outputs/logo-variations/`: current horizontal-with-tagline, horizontal-without-tagline, and stacked-without-tagline lockups. These SVG compositions contain outlined text and an embedded raster room mark.
- `assets/marks/roomcove-logomark.png`: current standalone mark for icons and animation preparation.
- [Archived logo approximation](../../TMP/brand/logo-cube.svg) and [archived mark approximation](../../TMP/brand/logo-cube-mark.svg): older approximations; do not use for new production.
- The cube is a room seen from a corner: terracotta and teal walls, a sand floor, and an amber sparkle where the redesign happens.

Use the current source artwork for exact reproduction. A future fully vector reconstruction would be a separate deliverable requiring comparison against the current PNG.

## Theme and tokens
- `brand/tokens.css`: colours, gradients, glows, radii and type for the website and any app UI.
- `brand/email-template.html`: starting email template using the same colours. Use a PNG of the current horizontal lockup in emails, as specified by `asset-briefs/briefs/email-branding.md`.
- `brand/slides-theme.md`: colours, type, layouts and rules for presentations.
- `brand/docs-theme.md`: colours, type, components and layouts for Google Docs.

## Core colours
| Name | Hex | Use |
| --- | --- | --- |
| Ink | #1F2A33 | Text, dark backgrounds |
| Sand | #F3EDE4 | Page background |
| Terracotta | #C9735A | Primary accent and walls |
| Coral | #E0825F | Gradient partner for terracotta |
| Teal | #3A6F79 | Secondary accent and walls |
| Amber | #F2A65A | Sparkle, highlights (one per view) |

## Website
- Hero: radial sand-to-teal gradient, logo, headline, one terracotta gradient button with a soft glow.
- Cards: white, 18 px radius, soft shadow.
- Keep the terracotta gradient for the main action only.
