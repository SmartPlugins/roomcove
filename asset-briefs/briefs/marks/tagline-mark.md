# Brief: RoomCove tagline mark

Exact text: **Your room, reimagined. Live it!**

Set one line in [Baumans](https://fonts.google.com/specimen/Baumans?preview.script=Latn), Regular (400), using the actual font outlines and native kerning. Preserve the capital Y and L, comma after room, period after reimagined, and final exclamation mark. No quotation marks in the artwork.

## Visual treatment

- Color: brand slate #6B7780, giving the supporting line a quiet, readable relationship to the terracotta/teal wordmark.
- Background: true transparency, including letter counters.
- Keep the glyphs unmodified; no synthetic bold, stretching, extra symbols, or external glow.
- Pair with RoomCove in Eagle Lake Regular (400), following [word-mark.md](word-mark.md). The wordmark carries the color gradients and central amber warmth.
- The supplied pairing centers the tagline at 84% of the visible wordmark width, with a 48 px vertical gap and 80 px outer padding. These are layout settings for this export, not changes to the font.

## Deliverables and repeatability

Outputs under `asset-briefs/outputs/tagline/`: standalone outlined SVG, standalone transparent PNG, sand-background preview, transparent wordmark/tagline pairing, and a pairing preview. Preview background: sand #F3EDE4 only; production PNGs remain transparent.

Generator: `asset-briefs/tools/build_tagline.py`, using Pillow and fontTools with the pinned font at `brand/fonts/baumans/Baumans-Regular.ttf`. Font license is alongside the font. `tagline-manifest.json` records font hash, renderer versions, exact text, dimensions, palette, and layout settings. Run `python asset-briefs/tools/build_tagline.py` from the repository root after generating the wordmark.

Verify all 27 visible glyphs (24 letters plus 3 punctuation marks), correct word spacing, clean edges, transparent background, and uncropped ascenders/descenders. Use the actual font rather than a generative approximation.
