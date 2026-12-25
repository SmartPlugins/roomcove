# RoomCove asset package

Open `index.html` for the full asset gallery and downloads. Everything is local; nothing has been published or emailed.

## Packages

| Folder | Deliverables |
| --- | --- |
| `icons/` | Transparent PNGs at 16/32/48/64/128/192/512/1024, ink tiles, Apple touch icon, multi-size ICO, comparison sheet. |
| `hero/` | Desktop 1600 × 900 and mobile 900 × 1200 PNG/WebP, safe-area previews, raster composition sources. |
| `social/` | 1200 × 630 PNG, SVG composition with outlined actual-font lettering, thumbnail previews. |
| `results/` | Empty-state and plan-saved RGBA PNG/WebP, light/dark proofs, editable raster composition wrappers. |
| `email/` | HTML template, sample, 2× logo, desktop/mobile/image-blocked browser previews. |
| `presentations/` | Self-contained editable five-layout HTML template, PDF proof, individual PNGs, contact sheet. Not a PowerPoint deck. |
| `animation/` | 13-second transparent WebM, ProRes 4444 alpha master, 390 lossless RGBA frames, 13.53-second looping GIF, MP4 on sand, poster, storyboard, registered layers and 27 glyphs. |
| `logo-variations/` | Three existing transparent logo lockups, self-contained mixed raster/vector SVGs, previews. |

The editable source for the animation is `asset-briefs/tools/build_animation.py`, with source assets and timing in `animation/layers/registration.json`. `animation/review.html` provides playback over light/dark/transparency-grid surfaces.

## Sources and repeatability

`generation-record.md` records the six built-in image-generation prompts and source-edit roles. Selected original images are retained in `generated-sources/`. No generation is required to repeat the final layouts. The existing mark and actual Eagle Lake/Baumans/Inter font files were used for typography and brand assembly.

Build tools live under `asset-briefs/tools/`. They require Python with Pillow, NumPy, fontTools, resvg-py, Playwright, and pypdf for verification; the local copies used here are under `.tmp/wordmark-tools/`. Browser proofs use installed Microsoft Edge in headless mode. Video exports use the installed FFmpeg. Per-package manifests record relevant settings and hashes; `delivery-manifest.json` provides the final inventory and checks.

## Scope and limits

- Illustrations are generated concept art, not photographs or verified before/after product outcomes. Desktop/mobile hero art is deliberately art-directed, with different compact seating details.
- Room-base reconstruction and extracted spark are animation derivatives. The final 75 lossless frames use the exact original assembled lockup.
- The WebM and ProRes exports have been decoded to verify alpha. The GIF uses binary transparency, and its soft halo is simplified. The MP4 preview is intentionally opaque on sand.
- Email proofs were checked in headless Edge at desktop/mobile sizes and with an intentionally blocked image. They are not claims of Outlook/Gmail client testing.
- Presentation layouts are editable HTML/CSS with a PDF proof, not PPTX. Text can be edited directly in the browser and saved using the template's button.
- No website metadata, app manifest, email service, or live slide system has been changed.
- `roomcove-assets.zip` excludes the large ProRes file, lossless frame sequence, old revisions, and QA files. These remain in the workspace. The ZIP retains project-relative paths for the included build sources, selected inputs, fonts/licenses, and deliverables.
