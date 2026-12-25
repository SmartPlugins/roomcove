# RoomCove animation: transparent asset extraction

Historical prompt. Superseded by [animation-layers.md](../briefs/animation-layers.md) and [brand-animation.md](../briefs/brand-animation.md). Use those current briefs for the source mark, gradient wordmark, glyph layers, and export requirements. The instructions below are retained as history.

Brand standard: use RoomCove everywhere. Wordmark: [Eagle Lake](https://fonts.google.com/specimen/Eagle+Lake?preview.script=Latn), Regular (400). Tagline: [Baumans](https://fonts.google.com/specimen/Baumans?preview.script=Latn), Regular (400). Use the actual fonts; rebuild older reference lettering when needed. Favicons and app icons use the matching room-cube mark without text. See [brand guide](../../docs/brand.md).

Status: prepared prompt; not run.
Source: the supplied horizontal logo image, also available to the user in Google Flow. Its room geometry and palette are the visual reference; its old spelling and typography must be replaced before extracting text assets.
Related animation brief: `../briefs/brand-animation.md`.

## Workflow

Use the original reference for every extraction. Request one asset per output, repeating the master prompt with the relevant asset instruction below. Do not extract later assets from an earlier generated cutout; this can compound changes to the design.

First prepare a complete transparent lockup with "RoomCove" in Eagle Lake Regular (400) and the tagline in Baumans Regular (400), using the actual fonts in an editor. Use this updated lockup as the reference for every text extraction. Extract architectural layers from the original image. Request actual alpha transparency if the selected tool supports it. A rendered checkerboard is not transparency. If alpha export is unavailable, use an image editor with masking and alpha export to finish the cutouts. Do not treat a flat background output as a completed transparent asset.

For accurate animation assembly, all component files should share the original image's pixel dimensions and retain their original positions. If the tool changes the canvas or crops the output, realign and export the assets in an image editor before animation.

## Master prompt — paste for every asset

Use the attached logo image as the visual source for the room geometry, perspective, proportions, colors, and internal gradients. This is a precise asset extraction task with mandatory updated lettering: the wordmark must read "RoomCove" in Eagle Lake Regular (400), and the tagline must use Baumans Regular (400). Preserve typography and spacing only when extracting from the updated, correctly typeset lockup. If the supplied image still has the previous lettering, rebuild the text with the actual approved fonts in an editor before extracting text assets.

Extract ONLY the element specified in the asset instruction below. Remove every other element and remove the entire warm ivory background. Keep the selected element in its exact original position and at its original scale on a canvas with the same pixel dimensions as the reference image.

Deliver one still image with a genuinely transparent background and an alpha channel, preferably a lossless PNG. Do not render a checkerboard, white rectangle, ivory backdrop, caption, border, registration mark, or filename into the image. Do not recenter, resize, crop tightly, redraw, restyle, or add new details.

Preserve clean antialiased edges without pale fringes or background-colored halos. The warm cream floor and upper rim are solid parts of the room logo; retain them when included in the selected asset. The dark arched cove is also part of the logo, not a hole to make transparent.

Do not include animation, camera movement, or additional visual effects. Do not add a glow unless the asset instruction specifically requests it. If you cannot export true alpha transparency, report that limitation instead of simulating it with a checkerboard.

ASSET TO EXTRACT: [Paste one asset instruction from the list below.]

## Asset instructions

### 01 — Complete lockup reference

Extract the entire room icon, updated RoomCove wordmark in Eagle Lake Regular (400), and tagline in Baumans Regular (400) as one transparent image. Preserve their approved placement and spacing from the updated lockup. Retain the original spark and its local glow. Remove only the background outside the artwork. Exact text: "RoomCove" and "Your room, reimagined. Live it!"

Suggested filename: `roomcove-lockup-reference.png`.

### 02 — Room icon without spark or glow

Extract the complete room icon only: terracotta left wall, teal right wall, cream floor and upper rim, and dark arched cove. Remove all text. Remove the amber four-point spark and its surrounding light spill, restoring the underlying cove shading to match the adjacent dark interior. Preserve all architectural edges and perspective. This restored area is an edit because the source does not show the unlit surface beneath the spark.

Suggested filename: `roomcove-room-base.png`.

### 03 — Left wall

Extract only the terracotta left wall, including its visible outer side thickness. Preserve its boundaries, gradients, and perspective. Exclude the cream upper rim, floor, right wall, cove interior, spark, glow, and all text. Where the arched opening interrupts the wall, preserve that cutout boundary and leave the excluded area transparent.

Suggested filename: `roomcove-left-wall.png`.

### 04 — Right wall

Extract only the teal right wall, including its visible outer side thickness. Preserve its boundaries, gradients, and perspective. Exclude the cream upper rim, floor, left wall, cove interior, spark, glow, and all text. Preserve the arched opening boundary and leave excluded areas transparent.

Suggested filename: `roomcove-right-wall.png`.

### 05 — Floor

Extract only the cream diamond-shaped floor surface inside the room icon. Preserve its perspective and base cream shading. Remove the amber light spill from the spark, restoring a neutral cream surface consistent with the surrounding floor. Exclude walls, upper rim, cove, spark, text, and background.

Suggested filename: `roomcove-floor.png`.

### 06 — Upper rim

Extract only the cream upper rim along the top of the room icon. Preserve its exact angular geometry and shading. Exclude the walls, floor, cove, spark, glow, and all text.

Suggested filename: `roomcove-upper-rim.png`.

### 07 — Cove interior

Extract only the dark arched cove interior. Preserve the arch shape and dark teal-to-ink shading. Remove the spark and amber glow, restoring continuous dark shading beneath them. Exclude walls, rim, floor, text, and background. Keep the dark interior opaque; only the area outside this shape should be transparent.

Suggested filename: `roomcove-cove-interior.png`.

### 08 — Spark without glow

Extract only the amber four-point spark at its exact original size, position, and orientation. Preserve its silhouette and color. Remove the surrounding glow, cove, room icon, wordmark, tagline, and background. Keep clean edges suitable for rotation and scaling during animation.

Suggested filename: `roomcove-spark.png`.

### 09 — Wordmark

Extract only the wordmark "RoomCove" from the updated lockup, typeset in Eagle Lake Regular (400). Preserve its approved letter shapes, spacing, baseline, position, and dark ink color. Exclude the room icon, spark, tagline, and background. Do not substitute another font or preserve old reference lettering. Preserve the transparent counters inside letters.

Suggested filename: `roomcove-wordmark.png`.

### 10 — Complete tagline reference

Extract only the tagline "Your room, reimagined. Live it!" from the updated lockup, typeset in Baumans Regular (400). Preserve its exact spelling, capitalization, comma, period, exclamation mark, approved glyph shapes, spacing, baseline, position, and gray color. Exclude every other element and the background. Do not substitute another font or preserve old reference lettering.

Suggested filename: `roomcove-tagline-reference.png`.

## Tagline characters for animation

Use the updated Baumans tagline as a placement reference. For reliable spelling and alignment, separate its characters in an image/vector editor or use Baumans Regular (400) as editable text in the animation application. Keep the wordmark in Eagle Lake Regular (400) throughout the animation.

Create one layer per visible character, including repeated letters and punctuation. The exact sentence contains 24 letters and 3 punctuation marks, giving 27 visible character layers. Preserve spaces as layout positions, not visible assets. Name layers in sentence order, for example `tagline-01-Y`, `tagline-02-o`, and `tagline-03-u`.

If extracting individual characters with the image tool, repeat the master prompt and use this instruction:

"Extract ONLY [character] at [its exact word and occurrence] in the tagline. Keep this specific glyph in its exact original position on the full reference-sized transparent canvas. Remove all other characters and artwork. Do not generate another copy of the glyph or move it to the center."

Example: "Extract ONLY the lowercase r that is the first letter of the word reimagined."

## Effects and outline assets

- Generate the spark's animated gradient halo procedurally in the animation application so its opacity, radius, and color remain controllable. The glow should fade to alpha without a rectangular background.
- Build the opening outlines from the approved vector geometry or traced paths. Outlining the alpha edge of a raster wordmark does not reliably reproduce its internal letter contours.
- Use masks over the colored wall, floor, rim, cove, and wordmark layers for the gradual color reveal. The spark-free room base is a convenient fallback for a unified reveal.
- The complete room base and separate architectural layers are alternative assembly options. Avoid stacking duplicate opaque versions of the same surfaces.

## Acceptance checks

- Inspect alpha transparency over both light and dark backgrounds; ensure no checkerboard pixels or ivory fringe are embedded.
- Confirm all assets retain the same canvas dimensions, original scale, and registration.
- Reassemble the layers and compare against the full lockup reference for gaps, doubled edges, typography changes, or altered proportions.
- Keep the original reference as the authority for room geometry and palette, and the updated lockup as the authority for spelling and typography. Generated segmentation may require manual edge cleanup.
