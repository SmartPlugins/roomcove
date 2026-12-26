# RoomCove Architecture

Flow and sequence diagrams for each step are in [diagrams.md](diagrams.md).

## System overview

RoomCove is a web application that transforms a room photo into a photorealistic redesign and generates costed improvement options—all powered by AI and constrained by a user's budget. Features are labelled with their phase; [Phase 0](../features/phase-0.md) is built first.

```
User Input (Photo + Budget + Style)
    ↓
[Next.js app in web/]
    ├── Form validation
    ├── Image upload & preview
    └── Cost cap enforcement
    ↓
[AI providers, called from server code]
    ├── Room brief (structured data, checked by the visitor)
    ├── Three improvement options
    │   (estimated costs, within budget; the visitor picks one)
    └── Redesigned room image for the chosen option
        (preserving walls, windows, doors)
    ↓
[Result Display]
    ├── Before/after slider
    └── Ranked change list with total
    ↓
[Shared Plan Page, Phase 2]
    └── Unique link, viewable by anyone
```

## Key components

### 1. Frontend (Next.js)
- **Upload screen:** accepts photo, budget ($), optional style picker (Match my room by default, Scandinavian, Modern, Boho, Minimal, Traditional)
- **Brief and options screens:** a summary the visitor can correct, then three options to choose from, with items they can untick
- **Result screen:** before/after slider + the chosen option's change list
- **Shared plan page (Phase 2):** read-only design and cost breakdown for any visitor
- **Responsive:** mobile-first design that works on phones

### 2. AI generation

Nano Banana 3 creates the redesigned image, because it did best in the [first image test](../tech/image-model-test.md). FLUX.2 pro and FLUX Kontext pro can be chosen instead. A separate vision model reads the photo and writes the brief; 1min.AI is proposed for testing and is not yet confirmed. Both sit behind interfaces so they can be swapped. The app reaches both through 1min.AI for now. FLUX direct is optional until the account has credits.

- **Room brief:** takes original photo + form answers → produces one structured record that every later step reads
- **Options generation:** takes room brief + photo → produces three costed options (Quick refresh, Balanced, Full budget)
  - Each has furniture moves, which are free, and a ranked list of changes (e.g., "New sofa", "Paint accent wall", "Add area rug")
  - Each change includes reason and estimated cost
  - Total cost of each option ≤ user's budget
- **Image generation:** takes original photo + chosen option → generates redesigned room, following the [design brief](../features/design-brief.md)
  - Preserves walls, windows, doors in original position
  - Maintains lighting and spatial consistency
  - Changes only what the visitor asked for or what the wall sizes require, and keeps the rest of the room's look

### 3. Automation (n8n, optional, Phase 3)

n8n is not used in Phase 0; designs are stored by the app.

- **Email delivery:** when design is ready, email shareable link to user
- **Plan storage:** persist designs and costs for retrieval via unique URL
- **SMS alerts:** optional future phase
- **Voice intake:** Smallest AI design consultant asks "what's this for?" then routes to app

### 4. Daily credit cap
- Each visitor gets X makeovers per day
- Prevents cost overruns
- Shows friendly message when limit reached ("Come back tomorrow!")

## Data flow

### Upload flow
```
1. User uploads room photo (JPG, PNG, WebP or HEIC, any orientation)
2. The browser turns it upright and shrinks it to 1600 pixels on the long side
3. The server checks the photo and the answers again, and removes location data
4. The room is saved under a long random ID
```

### Generation flow
```
1. The vision model reads the photo and answers → room brief
2. User checks and corrects the brief
3. First pass: Generate three improvement options
   - Estimate cost for each change
   - Rank by difference made for the money
   - Code verifies each total ≤ budget
4. User picks one option and can untick items
5. Second pass: Generate redesigned room image for that option
   - Constraint: walls, windows, doors stay in place
   - Constraint: realistic lighting and furniture scale
6. Return the image to frontend
```

### Result flow
```
1. Frontend renders before/after slider
   - Original on left, redesign on right
   - Smooth drag interaction
2. Renders change list below
   - Item title, reason (one line), cost
   - Total and amount left at bottom
3. Phase 2: Share button generates unique URL
4. Phase 3: n8n (optional) sends email with link
```

### Shared plan flow (Phase 2)
```
1. User clicks "Share this plan"
2. Frontend generates unique ID and URL
3. Plan data (image, changes, budget) stored
4. Link is copyable, shareable with no login required
5. Any visitor can view:
   - Original photo
   - Redesigned photo
   - Full change list with costs
   - Total budget used
```

## Server code

The Next.js app holds the pages and the server code, so no separate backend is needed.

- `POST /api/rooms` saves a new room; `PUT /api/rooms/[id]` updates it
- `POST /api/rooms/[id]/brief`, `/options` and `/redesign` run the three AI steps
- `/room/[id]` shows a saved room, followed by its brief, options and result pages. Its photo and redesign can be opened by anyone with the link
- `lib/plan.ts` holds the rules on money, wall sizes and what must stay
- `lib/usage.ts` counts the AI steps each day and allows one at a time for each room
- `lib/storage.ts` saves rooms in `web/.data` on your own computer. It sits behind an interface, so cloud storage can replace it before the app goes online
- `lib/ai/` holds the AI providers. They are connected to the app, and so far tested only with made-up replies
- API keys are read only in server code

## Constraints and fallbacks

| Constraint | Why | Fallback |
|---|---|---|
| Walls/windows/doors must stay in place | Ensures "same room" feeling | Restyle-only mode: the image changes only wall colour, textiles, lighting and decor, and furniture stays where it is. Rearrangement ideas appear as written suggestions. Chosen if testing shows walls, windows or doors keep moving; not detected automatically |
| Total cost must ≤ budget | Core value prop | Code drops the lowest-ranked items that have a cost until the total fits |
| Daily credit cap | Cost control | Show "Come back tomorrow" message |
| Saved photo limit (4 MB) | Upload speed | The browser shrinks the photo first; the server refuses anything larger |
| Three options, up to 8 changes each | Cognitive load + cost estimation accuracy | Ask the AI once more, then show a friendly error with a retry |

## Design principles

1. **Simplicity:** A few screens only (form, brief, options, result; shared plan in Phase 2)
2. **Mobile-first:** All interactions work on a phone
3. **Budget is the guardrail:** Every feature enforces or respects the budget constraint
4. **Transparency:** Show change breakdown so users understand the redesign
5. **Shareability (Phase 2):** Every design gets a link; no login required to view

## Performance considerations

- **Image generation time:** ~30–60 seconds (estimate, not measured yet)
- **Options generation:** ~10–20 seconds
- **Frontend response:** Keep UI responsive during generation (spinner, progress state)
- **Storage:** Plan data is small (image URL + JSON list); can scale to thousands of designs

## Security and privacy

- **Uploaded photos:** saved with the visitor's private session; how long they are kept is an [open question](../features/phase-0.md#open-question)
- **Shared plans (Phase 2):** unique URLs are unguessable (use UUID v4)
- **Daily caps:** per-visitor, tracked by browser cookie or IP (simple; can be spoofed but acceptable for a first version)
- **No authentication:** anyone with the session address can open it; from Phase 2, anyone can view a shared plan (feature, not a bug)

## Testing strategy

From [docs/plan/plan.md](../plan/plan.md):
1. Test on three real room photos (bedroom, kitchen, living room)
2. Verify walls, windows, doors stay in original position
3. Verify each option's total ≤ stated budget

## Future extensions

- **Cloud storage:** needed before the app goes online; not chosen yet
- **User accounts:** save designs, revisit plans
- **Email integration (Phase 3):** automatic delivery of plan links
- **AR preview (Phase 3):** model-viewer component for furniture placement
- **Voice agent (Phase 3):** Smallest AI design consultant
- **Multi-language:** support for non-English users
- **Advanced constraints:** avoid certain styles ("what must stay" is already in the first version)
