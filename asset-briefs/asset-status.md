# RoomCove asset status

Updated 2026-12-25. The planned asset packages have been created locally and are ready for visual review. Nothing has been published, installed into an application, or emailed.

Open [the gallery](outputs/index.html) for previews and downloads. [The package guide](outputs/README.md) describes sources, build tools, and delivery limits.

## Current inventory

| Asset | Status and location |
| --- | --- |
| Room mark | Current source: `assets/marks/roomcove-logomark.png`; original remains unchanged. |
| Wordmark and tagline | Eagle Lake and Baumans outlined SVGs, synchronized transparent PNGs, previews, and pairing under `outputs/wordmark/` and `outputs/tagline/`. |
| Three logo variations | Transparent PNGs, self-contained SVG compositions, previews, and manifest under `outputs/logo-variations/`. |
| Favicons/app icons | Created under `outputs/icons/`: transparent PNG sizes, ink tiles, Apple touch icon, and 16/32/48 ICO. The 16 px derivative strengthens the existing spark center by one pixel. |
| Website hero | Created under `outputs/hero/`: desktop 1600 × 900 and mobile 900 × 1200 PNG/WebP, safe-area proofs, and editable raster composition wrappers. |
| Social card | Created under `outputs/social/`: 1200 × 630 PNG, SVG composition, and thumbnail proofs. |
| Results illustrations | Created under `outputs/results/`: empty-state and saved-plan RGBA PNG/WebP, light/dark proofs, and raster composition sources. |
| Animation layers | Created under `outputs/animation/layers/`: original/reconstructed base, room masks, spark, halo, outlines, colored wordmark, 27 glyphs, registration JSON, and contact sheets. |
| Brand animation | Original master remains under `outputs/animation/`. Current web derivative: `outputs/animation/heart-loop-v2/`, with earlier spark emergence, stronger pre-color outlines, continuous scattered-letter motion, 13-second/30 fps transparent WebM, 390 lossless frames, and a 25 fps GIF. Prior `heart-loop-v1` remains available. |
| Email branding | Created under `outputs/email/`: editable HTML, 2× current logo, sample, and desktop/mobile/image-blocked browser proofs. |
| Presentation branding | Created under `outputs/presentations/`: five editable HTML/CSS layouts, Save button, PDF proof, and PNG contact sheet. This is not a PPTX deck. |

## Source and review notes

- Current mark references/checksum are reconciled in active briefs and the brand guide. Historical prompts and briefs remain marked as earlier references.
- Final lockups preserve the 44% central amber wordmark gradient. The SVG gradient uses a shared clipped rectangle so its coordinates stay centered across glyphs.
- Generated room-base and spark are intermediate animation derivatives. Reconstruction is restricted to the arch in the assembled base; the final lossless hold uses the exact static logo composition.
- All generated illustration prompts, input roles, and source paths are documented in [generation-record.md](outputs/generation-record.md).
- The GIF uses binary transparency and simplifies the halo; the MP4 preview is intentionally opaque. The WebM and ProRes retain alpha.
- The v2 derivative was checked for decoded WebM alpha, 27 glyphs, exact lossless resolve/final pixels, and 13-second GIF duration. GIF letter-spill/organizing frames use 40 ms delays; early holds are at most 280 ms. `web/scripts/sync-brand-assets.mjs` selects its WebM and unchanged poster for the application.
- Email browser proofs are not claims of Outlook/Gmail testing. Presentation sources are editable HTML/CSS with PDF proofs, not PowerPoint.
- Per-package manifests and `outputs/delivery-validation.json` record actual export and playback checks. Review limits are summarized in `outputs/delivery-manifest.json`.

## Next stage

Review the gallery and animation for visual preferences. After that, integrate the chosen icons, images, and motion into the application/website; test real email clients if using the template; and convert the presentation package to a specific slide application if needed.

The compact ZIP excludes the large ProRes file, individual lossless frames, prior revisions, and QA files. Those remain available in the workspace.
