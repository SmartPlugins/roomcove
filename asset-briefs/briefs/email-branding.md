# Brief: RoomCove email branding

Status: assets created locally under `asset-briefs/outputs/email/`; ready for visual review. Follow [production-standards.md](production-standards.md). Starting template: `brand/email-template.html`.

## Layout and content

Retain a 600 px desktop email card with a fluid width capped at 600 px for narrow screens. Use a sand outer background, white content area, ink headline, slate body copy, and one terracotta CTA with a solid-color fallback. Preserve editable content placeholders: headline, body, CTA label/URL, logo URL, and unsubscribe URL. Do not invent a live campaign, destination, or recipient.

Use the current horizontal logo **without tagline** as the header image, displayed at approximately 280 px wide on desktop and fitted within mobile content width. The text-free room mark is acceptable only for a separately named compact variant. The older approximate logo SVG must not be used. Logo wordmark/type and gradient come from the actual asset; do not depend on email font loading to recreate them.

If the tagline is used separately in a sample, use its rendered Baumans asset and include meaningful alt text. General headline/body copy uses Inter with Helvetica/Arial fallbacks. Keep useful email content as live HTML rather than one large image.

## Deliverables and assembly

Output folder: `asset-briefs/outputs/email/`. Deliver a revised editable HTML template, transparent 2× logo PNG for 280 px display, desktop/mobile rendered previews at 600 and 375 px, an image-blocked preview, and manifest. Template source changes can later be copied back into `brand/` after review; this production brief does not authorize sending email.

Use table-based layout and inline styles. Preserve readable fallback colors when gradients or web fonts are unavailable. Add image width/height attributes, responsive sizing, and alt="RoomCove". Use placeholder URLs during preview and identify them in handoff notes.

## Acceptance

Current logo and exact casing, no distorted artwork, readable CTA/body copy, no horizontal overflow at mobile width, reasonable image-blocked rendering, working placeholder substitution, and no unintended disclosure in sample data. Record which email clients or preview environments were actually checked; do not imply universal client testing from browser screenshots alone.
