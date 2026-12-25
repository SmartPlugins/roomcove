# Asset briefs (RoomCove)

Prompts, briefs and generation notes for RoomCove's images and marketing assets.

This folder is separate from the product code on purpose. Nothing here is imported by the app.

## Structure
- `briefs/`: active briefs with production/generation directions included in each document
- `briefs/marks/`: specifications for the three standalone brand components
- [Historical archive](../TMP/README.md): earlier briefs, generation prompts, approximate SVGs, and superseded exports; active briefs take precedence
- `outputs/`: final files that get copied into the website, emails or the app, with their source prompt noted

## Brand references
- Logo, theme and tokens: `../brand/` and `../docs/product/brand.md`
- Colours: ink #1F2A33, sand #F3EDE4, terracotta #C9735A, teal #3A6F79, amber #F2A65A
- Tagline: "Your room, reimagined. Live it!"
- Wordmark: "RoomCove" in [Eagle Lake](https://fonts.google.com/specimen/Eagle+Lake?preview.script=Latn), Regular (400).
- Tagline type: [Baumans](https://fonts.google.com/specimen/Baumans?preview.script=Latn), Regular (400), across all assets.
- Use the actual fonts for text and rebuild older reference lettering. Favicons and app icons use the same room-cube mark and palette without text. Follow `../docs/product/brand.md` for export rules.

## Current briefs and output status

See [asset-status.md](asset-status.md) for the checked inventory, remaining work, and animation dependencies.

- [Logo variations](briefs/logo-variations.md): three assembled layouts; PNGs, SVGs, and previews exist under `outputs/logo-variations/`.
- [Room mark](briefs/marks/logo-mark.md): current source, visual specification, checksum, and reproduction rules.
- [Wordmark](briefs/marks/word-mark.md): Eagle Lake, wall-color gradients, and central amber warmth.
- [Tagline](briefs/marks/tagline-mark.md): Baumans tagline and wordmark pairing.

## Supporting assets and animation

Hyperframes skills are installed project-locally under `.agents/skills/`. See [the integration guide](../docs/tech/hyperframes.md) and [the effect enhancement brief](briefs/hyperframes-effects.md) for the proposed next animation iteration. This setup does not modify or re-render the current exports.

The packages below have been created locally. Open [the asset gallery](outputs/index.html) for previews and downloads, or read [the package guide](outputs/README.md). They are ready for visual review; website/app integration and external publishing have not been performed.

- [Shared production standards](briefs/production-standards.md): current sources, fonts, palette, transparency, repeatable exports, and delivery stages.
- [Favicon and app icons](briefs/favicon.md): transparent/ink masters, PNG sizes, ICO, and touch icons.
- [Animation layers](briefs/animation-layers.md): registered room/spark/mask layers, outlines, and 27 tagline glyphs.
- [Brand animation](briefs/brand-animation.md): current 13-second screenplay, final gradient lockup, alpha master, WebM, and GIF.
- [Social card](briefs/social-share-card.md): 1200 × 630 card using current typography and a transformation thumbnail.
- [Website hero](briefs/hero-image.md): desktop/mobile sketch-to-design illustrations and copy-safe layouts.
- [Results illustrations](briefs/results-illustration.md): separate empty-state and saved-plan scenes.
- [Email branding](briefs/email-branding.md): responsive template, current logo exports, and rendered checks.
- [Presentation branding](briefs/presentation-branding.md): five reusable slide layouts and editable deliverables.

The earlier [tagline options](../TMP/asset-briefs/briefs-old/tagline-options.md) are historical copy exploration; the current tagline is fixed above. The presentation package is editable HTML/CSS with a PDF proof, not PowerPoint. Email proofs were checked in a browser, not across email clients. Animation includes transparent WebM, ProRes alpha master, lossless frames, and a GIF with simplified transparency.

The [earlier logo suite](../TMP/asset-briefs/briefs-old/logo-suite-cube.md) and [logo-v2 brief](../TMP/asset-briefs/briefs-old/logo-v2.md) are historical references. Use current mark and variation briefs for new production. Keep new generation instructions inside the corresponding brief; `../TMP/asset-briefs/prompts/` retains earlier tool prompts.
