# RoomCove Google Docs design system

Use this guide for any RoomCove Google Doc (proposals, product briefs, technical specs, memos, and external PDFs). It translates `DESIGN.md`, `docs/product/brand.md`, `brand/tokens.css`, and `brand/slides-theme.md` into Google Docs–native styles and components.

---

## 1. Page setup

| Setting | Printable / Everyday Docs (default) | Branded Cover / Digital-Only PDFs |
| --- | --- | --- |
| **Page size** | Letter (8.5 × 11 in) or A4 | Letter (8.5 × 11 in) or A4 |
| **Orientation** | Portrait (Landscape for wide tables) | Portrait |
| **Margins** | 1.0 in all sides (0.75 in for dense specs) | 1.0 in all sides |
| **Page color** | White `#FFFFFF` | Sand `#F3EDE4` (cover or full digital doc) |

> Use **File → Page setup** to set margins and page color. Keep everyday working docs on White `#FFFFFF` so they print cleanly without wasting ink.

---

## 2. Colours (Custom palette)

Add these exact hex values under **Text color / Highlight / Table background → Custom**:

| Role | Name | Hex | Google Docs usage |
| --- | --- | --- | --- |
| Primary text & dark headers | **Ink** | `#1F2A33` | Body copy, Title, Heading 1, dark table headers (never use `#000000`) |
| Digital page & subtle tint | **Sand** | `#F3EDE4` | Branded digital page background, alternating table rows, code block shading |
| Warm surface tint | **Cream** | `#F7F0E2` | Callout box background, metadata summary card |
| Secondary text | **Slate** | `#6B7780` | Subtitle, captions, running headers/footers, metadata labels |
| Printable page & inverse text | **White** | `#FFFFFF` | Default page background, text inside Teal/Ink table headers |
| Primary accent | **Terracotta** | `#C9735A` | Heading 3, key-decision callout borders, primary section rules |
| Warm partner accent | **Coral** | `#E0825F` | Decorative cover accents (paired with Terracotta in artwork) |
| Secondary accent & links | **Teal** | `#3A6F79` | Hyperlinks, Heading 2, table header fills, info callout borders |
| Spark highlight | **Amber** | `#F2A65A` | Key metric / spark callout border (**maximum one per page**) |
| Hairline border | **Warm Hairline** | `#EADDC4` | Subtle table horizontal rules and section dividers |

---

## 3. Typography

Load **Inter** (and optionally **Eagle Lake** and **Baumans**) in Google Docs via **Font dropdown → More fonts...**.

### Font roles
- **Wordmark (`RoomCove`)**: **Eagle Lake**, Regular (400). *Prefer inserting the official PNG lockup rather than typing the wordmark* so the terracotta/teal/amber gradient and optical spacing are preserved. Never apply Bold to Eagle Lake.
- **Tagline (`Your room, reimagined. Live it!`)**: **Baumans**, Regular (400), Slate `#6B7780`. *Prefer the official horizontal-with-tagline PNG lockup* when paired with the logo.
- **Document copy & UI**: **Inter** across all headings, body text, tables, and captions.
- **Code / tokens / filenames**: **Roboto Mono** or **JetBrains Mono** (9.5 pt, Ink `#1F2A33`, optional Sand `#F3EDE4` highlight).

### Paragraph styles mapping

Configure these once and save via **Format → Paragraph styles → Options → Save as my default styles**:

| Google Docs Style | Font & Weight | Size | Color | Line Spacing | Space Before / After |
| --- | --- | --- | --- | --- | --- |
| **Title** | Inter Bold (700) | 26 pt | Ink `#1F2A33` | 1.15 | 0 pt / 4 pt |
| **Subtitle** | Inter Regular (400) | 13 pt | Slate `#6B7780` | 1.25 | 0 pt / 16 pt |
| **Heading 1** | Inter Bold (700) | 18 pt | Ink `#1F2A33` | 1.2 | 18 pt / 6 pt |
| **Heading 2** | Inter SemiBold (600) | 14 pt | Teal `#3A6F79` | 1.25 | 14 pt / 4 pt |
| **Heading 3** | Inter SemiBold (600) | 11.5 pt | Terracotta `#C9735A` | 1.3 | 10 pt / 2 pt |
| **Normal text** | Inter Regular (400) | 10.5–11 pt | Ink `#1F2A33` | 1.35 | 0 pt / 6 pt |
| **Header / Footer / Caption** | Inter Regular (400) | 9 pt | Slate `#6B7780` | 1.2 | 0 pt / 4 pt |

> Keep hyperlinks in **Teal `#3A6F79`**, underlined (standard accessibility), and avoid bright default blue `#1155CC`.

---

## 4. Logo & brand assets

Google Docs does not reliably preserve complex SVG gradients or embedded rasters on upload. Always insert the **transparent PNG exports** from `asset-briefs/outputs/logo-variations/` and `assets/marks/`:

| Placement | Asset to insert | Recommended width | Notes |
| --- | --- | --- | --- |
| **Cover page** | `asset-briefs/outputs/logo-variations/roomcove-logo-horizontal-tagline.png` | 2.5 – 3.0 in | Top-left or centered; use on White `#FFFFFF` or Sand `#F3EDE4` |
| **Top of memo / one-pager** | `asset-briefs/outputs/logo-variations/roomcove-logo-horizontal.png` | 1.8 – 2.2 in | Horizontal lockup without tagline |
| **Running header (pages 2+)** | `asset-briefs/outputs/logo-variations/roomcove-logo-horizontal.png` | 1.3 – 1.5 in | Enable **Different first page** on cover docs |
| **Compact / footer mark** | `assets/marks/roomcove-logomark.png` | 0.3 – 0.4 in | Text-free room-cube mark; pair with Slate `#6B7780` footer text |

- Never use the archived SVGs in `TMP/brand/`.
- Never recolor, stretch, or add drop shadows inside Google Docs to the logo PNGs.

---

## 5. Components (Google Docs–native)

Because Google Docs has no CSS cards or native callout blocks, build components using **tables** and **paragraph borders**:

### Callout boxes (1×1 table)
Insert a **1 × 1 table** with **0.14 in cell padding** (Table properties → Cell padding) and **Cream `#F7F0E2`** cell background:

| Variant | Left border | Top / Right / Bottom borders | Use for |
| --- | --- | --- | --- |
| **Info / Context** | 3 pt solid **Teal `#3A6F79`** | 0 pt (none) | TL;DR, background context, architecture notes |
| **Decision / Action** | 3 pt solid **Terracotta `#C9735A`** | 0 pt (none) | Approved decisions, action items, warnings |
| **Spark / Key Metric** | 3 pt solid **Amber `#F2A65A`** | 0 pt (none) | Highlighting one pivotal insight or metric (**max 1 per page**) |

### Data tables
- **Header row**: Fill **Teal `#3A6F79`** (or **Ink `#1F2A33`** for formal reports); text **White `#FFFFFF`**, Inter SemiBold 10 pt. Pin with **Table properties → Row → Pin header row**.
- **Body rows**: Alternating **White `#FFFFFF`** and **Sand `#F3EDE4`** (or Cream `#F7F0E2`); text **Ink `#1F2A33`**, Inter Regular 10 pt.
- **Borders**: Set vertical and outer borders to **0 pt**; keep horizontal row dividers at **0.5 pt Warm Hairline `#EADDC4`** for a clean architectural grid.
- **Cell padding**: 0.08 – 0.10 in.

### Metadata header block (for briefs & specs)
Use a borderless 2-column or 4-column table at the top of the document (Cream `#F7F0E2` fill, 0.5 pt `#EADDC4` bottom border) for **Author / Owner**, **Date**, **Status**, and **Reviewers** in 9.5 pt Inter (labels in Slate `#6B7780`, values in Ink `#1F2A33`).

### Section dividers & lists
- **Dividers**: Use **Insert → Horizontal line** or apply a **0.75 pt Warm Hairline `#EADDC4`** bottom border to `Heading 1`.
- **Lists**: Standard bullets or numbered lists, 0.25 in indent, Ink `#1F2A33`, 1.35 line spacing, 4 pt space after list items.

---

## 6. Starter document layouts

1. **Branded Proposal / Client Brief**
   - Page 1 (Cover): Optional Sand `#F3EDE4` page color (digital PDF) or White `#FFFFFF` (print), `roomcove-logo-horizontal-tagline.png` top-left, **Title** + **Subtitle**, metadata block, and one **Info** callout summarizing the scope. Insert a page break.
   - Pages 2+: White `#FFFFFF`, running header with `roomcove-logo-horizontal.png` (left) and doc title in Slate `#6B7780` (right); running footer with page number and `RoomCove` in Slate `#6B7780`.
2. **Internal Memo / One-Pager**
   - Single-flow White `#FFFFFF` page, 1.0 in margins.
   - `roomcove-logo-horizontal.png` (1.8 in) top-left, **Title**, 1-line Slate metadata (`Date · Owner · Status`), horizontal rule, and `Heading 2` / `Heading 3` sections.
3. **Technical Spec / RFC**
   - White `#FFFFFF` page, 0.75 in margins for tables and code.
   - **Title** + **Subtitle**, metadata table, **Info** callout (Goal / Non-goals), numbered `Heading 1` / `Heading 2` sections, and architectural tables.

---

## 7. What NOT to do

- **Never misspell the name**: always `RoomCove` (never `RoomCova` or `Roomcove`).
- **Never use default Google Docs styling**: no Arial/Calibri/Roboto body text, no `#000000` black text, and no default `#1155CC` link blue.
- **Never synthesize Bold on Eagle Lake or Baumans**, and never use them for body copy or headings.
- **Never overuse Amber `#F2A65A`**: keep the spark accent to at most one callout or highlight per page.
- **Never upload raw SVGs** from `TMP/brand/` or unverified sources into Google Docs; use the approved transparent PNGs in `asset-briefs/outputs/logo-variations/`.
