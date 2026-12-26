# RoomCove illustration generation record

Production date: 2026-12-25. Provider: built-in `image_gen` tool, not CLI/API fallback. Model version and seed were not exposed by the tool. Original returned images are retained under `generated-sources/`; their original tool-returned paths are recorded in `generation-sources.json`. Workspace-bound copies are the project sources. Generated output is not assumed deterministic; use these selected source files for repeat exports.

The brand marks and type were not generated. The actual current mark and font files were used in assembly. Generated images contain no brand lettering. Export sizes, framing, output hashes, and renderer versions are in package manifests and build scripts.

## Desktop hero prompt

Create a polished brand website hero illustration for RoomCove. Asset: landscape 16:9 composition, intended final 1600x900. Leave the LEFT 35 percent of the canvas as quiet low-detail warm sand #F3EDE4 negative space for HTML copy. In the remaining right 65 percent depict the SAME coherent modern cozy room transitioning diagonally from precise ink architectural sketch on its left to softly shaded finished interior on its right. One window, floor lamp, rug, compact seating and side table must correspond across sketch and finished treatments. Finished palette terracotta/coral accents #C9735A #E0825F, muted teal #3A6F79, cream floor, warm natural daylight, one restrained amber #F2A65A highlight in an arched niche. Soft dimensional gradients and subtle fine texture, clean perspective, uncluttered tasteful interior illustration, not photoreal, no people. Diagonal transition runs from upper right toward lower left within the scene area. Opaque sand to very pale teal background. NO text, lettering, logos, buttons, extra stars or watermarks. This is new room art, not a reconstruction of the brand's logo.

Tool setting: `transparent_background=false`.

## Mobile hero prompt

Create a portrait 3:4 brand website hero illustration for RoomCove, intended final 900x1200. TOP 35 percent is quiet warm sand #F3EDE4 negative space for HTML headline. Scene occupies lower 65 percent. Show one coherent modern cozy room transitioning diagonally from precise ink architectural sketch on the left to softly shaded finished interior on the right. One window, floor lamp, rug, compact sofa and small side table correspond across both treatments without changing architecture. Palette cream/sand, terracotta/coral #C9735A #E0825F, muted teal #3A6F79, warm daylight and one subtle amber highlight in arched niche. Polished editorial interior illustration with soft dimensional gradients and subtle texture, clean perspective and no clutter. Opaque sand to pale teal background. No words, lettering, logos, buttons, people, extra sparkles, or watermark. Keep whole scene inside margins. This is new illustration, not a logo.

Tool setting: `transparent_background=false`.

## Empty-state illustration prompt

Create a refined transparent-background UI empty-state illustration for RoomCove. Landscape 4:3 final intended 800x600. Centered modest isometric room corner with muted terracotta left wall, teal right wall, cream floor, dark arched niche and ONE restrained amber highlight inside. Beside room on right is a small blank plan card. Furnishing suggestions should be very faint ink outline shapes: compact sofa, side table, floor lamp, not solid furnishings. This is an EMPTY STATE before a plan exists. No checkmarks, no completion badges, no card writing, no readable text, numbers, prices, wordmarks, people, watermark, or fake UI. Clean soft gradients, subtle refined texture, warm friendly consistent perspective, generous 60px-equivalent clear outer margins. Actual alpha transparency outside objects; cream surfaces and dark niche remain opaque artwork. Do not draw checkerboard. Avoid shadows extending to canvas edges. New supporting illustration inspired by room-corner brand vocabulary, not an alternate logo.

Tool setting: `transparent_background=true`.

## Saved-plan illustration prompt

Create a refined transparent-background UI saved-plan confirmation illustration for RoomCove. Landscape 4:3 final intended 800x600. Centered modest isometric room corner with muted terracotta left wall, teal right wall, cream floor, dark arched niche and ONE restrained amber highlight inside. Three simplified solid furniture forms: compact sofa, side table, floor lamp. Beside room on right is a small cream plan card with short neutral horizontal lines and ONE understated teal completion tick. No readable words, prices, numbers, wordmark, people, watermark, or extra stars. Clean soft gradients, subtle fine texture, warm friendly consistent perspective, generous 60px-equivalent outer margins. Actual alpha transparency outside objects; cream surfaces and niche remain solid. Do not draw checkerboard. Supporting confirmation illustration, not a new brand logo.

Tool setting: `transparent_background=true`.

## Spark-free room base prompt

Input edit target: `assets/marks/roomcove-logomark.png`, inspected before editing. SHA-256: `8c3d7c8d0a4475083e86d8c8c2686e555b1f1dca6bc491d2fbff9acc6ec736d7`.

Edit the supplied RoomCove room logo to prepare an animation base. Change ONLY the central dark arch interior and warm light spill: remove the four-point amber spark entirely and remove its amber illumination on the arch/floor, reconstructing a calm deep ink-teal arch interior and neutral cream floor consistent with adjacent surfaces. Preserve EXACTLY the complete 504x592 room silhouette, terracotta left wall, teal right wall, cream top rim, cream floor, lower front faces, all texture, joints, perspective, original registration and scale. No new objects, text or extra sparkle. Actual alpha background outside original silhouette, opaque dark arch and cream surfaces. Do not crop or recenter. This is a spark-free unlit animation layer, not a redesign. Return only the edited room mark.

Tool setting: `transparent_background=true`. The returned image was not a pixel-exact copy of all invariant regions. Assembly therefore uses it only within the cove mask and preserves the original source elsewhere. This reconstruction is used for intermediate animation frames only; the final hold uses the original static lockup.

## Spark cutout prompt

Same input edit target and hash as above.

Extract ONLY the single four-point amber sparkle from the supplied RoomCove logo as a standalone transparent cutout for animation. Preserve its curved concave four-point silhouette, longer top/bottom tips, layered golden-amber luminous center and exact proportions. Exclude surrounding dark arch, walls, floor and broad halo. Clean antialiased edges fading to actual alpha. No background rectangle, checkerboard, text, new decoration or extra stars. Keep the sparkle centered on a transparent square canvas with generous padding. It is an animation component; match the supplied star shape rather than inventing a new sparkle.

Tool setting: `transparent_background=true`. The selected cutout is a generated animation derivative; final source spark pixels come from the original mark during the color reveal/hold.
