# Brief: RoomCove favicon and app-icon package

Status: assets created locally under `asset-briefs/outputs/icons/`; ready for visual review. Follow [production-standards.md](production-standards.md).

## Purpose and composition

Create recognizable mark-only icons for browser tabs, bookmarks, touch shortcuts, and app launchers. Use the current room mark. Include no wordmark, tagline, or initials. Preserve the terracotta/teal structure, cream room surfaces, dark arch, and single amber spark.

Prepare a transparent square master at 1024 × 1024. Fit the mark proportionally inside a 768 × 768 centered area, leaving at least 128 px outer padding. This is an upscaled derivative of the raster source, not a new higher-detail original. Also prepare a solid ink #1F2A33 square tile with the same centered mark. Do not bake rounded device corners into launcher assets.

At 16 and 32 px, inspect a direct downsample first. If details collapse, prepare a separately named small-size optical derivative: simplify texture and fine gradients, maintain the room silhouette and arch, and modestly strengthen the existing spark. Do not alter the canonical master. Record every small-size adjustment and compare it against the direct version.

## Deliverables

Output folder: `asset-briefs/outputs/icons/`.

- `roomcove-icon-transparent-1024.png` and `roomcove-icon-ink-1024.png`.
- Transparent PNGs at 16, 32, 48, 64, 128, 192, and 512 px.
- `favicon.ico` containing 16, 32, and 48 px images.
- `apple-touch-icon.png`: 180 × 180 opaque ink tile.
- `icon-192.png` and `icon-512.png`: opaque ink tile variants for application use.
- `icons-preview.png`: labeled comparison at native 16/32/48 sizes and enlarged views on light/dark backgrounds; editable layout and manifest.

## Assembly direction

Compose the existing room-mark PNG on square canvases; preserve aspect ratio and alpha. Use a pinned high-quality resize filter. Do not ask an image model to invent another logo. Deliver the icon package only; app/website manifest wiring is a later integration step.

## Acceptance

Recognizable room and spark at native display size, consistent centering, no text, no clipped tips or pale fringes, correct ICO entries and PNG dimensions. Keep transparent icons and opaque launcher tiles clearly named.
