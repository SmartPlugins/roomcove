# Technical Decisions & Trade-offs

## Why Next.js on Vercel?

**Decision (25 December 2026):** Build RoomCove as a Next.js app in `web/`, planned for Vercel. This replaces the earlier decision to use Lovable.

**Why:**
- Full control over the design, the photo handling and the choice of AI models
- One codebase for the pages and the server code that holds the private keys
- The code runs on your own computer and can move to another host
- **Trade-off:** we choose and set up storage, limits and hosting ourselves

The earlier [Lovable prompts](../plan/lovable-prompts-phase-0.md) are kept for reference.

---

## Which AI does what?

**Decision:** Nano Banana 3 creates the redesigned image, because it did best in the [first image test](../tech/image-model-test.md). FLUX.2 pro and FLUX Kontext pro can be chosen instead. A separate vision model reads the photo and writes the brief; 1min.AI is proposed for testing and is not yet confirmed. Both sit behind interfaces so they can be swapped. The app reaches both through 1min.AI for now. FLUX direct is optional until the account has credits.

**Why:** Reading a photo and editing one are different jobs, and the best model for each may change. The [design brief](../features/design-brief.md) sets what the image model is told.

---

## Why preserve walls/windows/doors in the redesign?

**Decision:** Constraint the AI to keep walls, windows, and doors in their original positions.

**Why:** Preserves the "same room, reimagined" feeling. Users want to see *their* room redesigned, not a completely different room. Without this constraint, the AI might hallucinate windows or tear down walls, breaking the core value prop.

**Like for like:** The redesign also stays as close as possible to the visitor's real room and the look they asked for, so before and after can be compared directly. It departs from that only where the room's dimensions require it.

**Risk:** If the AI can't consistently preserve walls, the product feels broken.

**Fallback:** Restyle-only mode. The redesigned image changes only wall colour, textiles, lighting and decor, and the furniture stays where it is. Rearrangement ideas still appear, as written suggestions. We choose this mode if testing shows that the image editing keeps moving walls, windows or doors; the app does not detect it automatically.

**Why this fallback:** Keeping the real room recognizable matters more than showing furniture moved.

**How it's enforced:**
1. The image instruction lists the walls, windows and doors to keep, as set out in the [design brief](../features/design-brief.md)
2. We test on three real room photos (bedroom, kitchen, living room) before release

---

## Why a daily credit cap?

**Decision:** Limit each visitor to X makeovers per day (e.g., 5 designs).

**Why:** 
- Each design costs money (paid AI calls)
- Without a cap, a bored user could spam the button and run up a $100+ bill
- We want to control costs

**Trade-off:** Slightly annoying UX ("Come back tomorrow!"), but essential for cost control.

**How it works:**
- Track via browser cookie or IP address (simple, good enough for a first version)
- Show friendly message: "You've made 5 designs today. Come back tomorrow for more!"
- Reset daily at midnight UTC

---

## How is the visitor's style used?

**Decision:** Style is optional and starts as "Match my room". The chosen style goes into the room brief, shapes the options and guides the image. See [Phase 0](../features/phase-0.md).

---

## Why shareable links instead of user accounts?

**Decision:** From Phase 2, each design gets a unique, shareable link. No login required. In Phase 0, a private session address brings visitors back to their own room.

**Why:**
- Simpler to build (no auth, no database)
- More accessible (share with anyone: friends, family, Realtor)
- Lower friction (no sign-up barrier)
- Keeps the scope small
- **Trade-off:** No way to "save your designs" to your account (but that's a future feature)

**Implementation:**
- Generate a UUID v4 for each design
- Store plan data (photo URLs, changes, budget) in the app's storage
- URL: `https://roomcove.app/plan/[uuid]`
- Anyone with the link can view; no password needed

---

## Why n8n for automation (optional)?

**Decision:** Use n8n as the optional second layer for email delivery and design storage.

**Why:**
- Decouples app logic from automation
- Easy to swap in/out (no changes needed in the app)
- Free tier supports small volumes
- Familiar to no-code teams
- **Trade-off:** Adds complexity; not needed for the first version (the app stores designs itself)

**When to use:**
- Phase 0: Skip n8n, store designs in the app
- Phase 3: Add n8n for email delivery + persistent design storage

---

## Why Hyperframes for brand animation?

**Decision:** Use Hyperframes (custom HTML animation authoring) for the brand reveal video.

**Why:**
- Pixel-perfect control (GSAP timeline, recorded seed for reproducibility)
- Matches the existing design spec ([DESIGN.md](../../DESIGN.md))
- Can render to silent WebM + GIF for different platforms
- **Trade-off:** More complex than a quick AI video generation, but ensures brand consistency

**When brand animation is needed:**
- YouTube/social video of product demo
- Landing page animated hero
- Email campaign header

**Who builds it:** Use the `.agents/skills/hyperframes/` skill set to author the composition.

---

## Why test on three real room photos?

**Decision:** Validate the core constraint (walls stay in place) on three real, diverse room types.

**Why:**
- Bedroom, kitchen, living room have different lighting, furniture, complexity
- Real photos are harder to process than staged test images
- Proves the AI works in the wild, not just on ideal inputs
- Required by our test plan ([docs/plan/plan.md](../plan/plan.md))

**Success threshold:** Walls, windows, doors stay in place on 80%+ of tests.

---

## Why not add AR preview in the first version?

**Decision:** Leave AR out of the first version.

**Why:**
- The first version is: upload photo → room brief → three options → AI redesign
- AR adds 3–5 days of work (model-viewer integration, 3D model sourcing)
- Higher risk of bugs in the first release
- **Future:** AR is planned for Phase 3

**How to add AR later:**
1. Use model-viewer (open-source Web Component) on the result screen
2. For each change, provide a 3D model (or find one from Sketchfab/Poly Haven)
3. Let user tap "AR preview" → shows furniture placed in live camera view
4. Use device orientation + touch to move/scale the model

---

## Why not include voice intake in the first version?

**Decision:** Plan for voice (Smallest AI) but leave it for Phase 3.

**Why:**
- The first version validates the core product (photo → options → redesign)
- Voice adds complexity: Smallest AI account, n8n workflow, phone routing
- Nice-to-have, not critical at first

**How to add later:**
1. Set up Smallest AI with a design consultant agent
2. Agent asks: "What room? Budget? Style?"
3. Opens the app with a pre-filled form
4. User gets email with shareable plan link

---

## Why silent video for brand reveal?

**Decision:** Keep the brand animation (13 seconds) silent; no background music or voiceover.

**Why:**
- Simpler production (no audio editing, no copyright issues)
- Works in any context (social media on mute, email, landing page)
- Matches existing spec ([DESIGN.md](../../DESIGN.md): "Keep video silent")
- Animation alone is engaging enough

---

## Security and privacy decisions

| Decision | Rationale |
|---|---|
| No login required | Lower friction, first-version scope |
| Shared links (Phase 2) are unguessable (UUID) | Prevents casual discovery, good enough to start with |
| No persistent user accounts | Simplifies backend, can add later |
| How long photos are kept | Not decided yet; see the [open question](../features/phase-0.md#open-question) |
| Daily cap tracked by cookie/IP | Simple; acceptable for a first version (can be spoofed) |

---

## Later priorities

1. **User accounts** – save designs, revisit plans
2. **Persistent storage** – choose a cloud database and photo storage
3. **Email integration (Phase 3)** – deliver plan links automatically
4. **AR preview (Phase 3)** – model-viewer for furniture placement
5. **Voice agent (Phase 3)** – Smallest AI design consultant
6. **Multi-language** – support non-English users
7. **Analytics** – track popular styles, budget ranges, ROI of changes

---

## Questions to revisit

- **Q:** Can the image model consistently preserve walls on diverse room photos?  
  **A:** Testing will tell. See test plan in [docs/plan/plan.md](../plan/plan.md).

- **Q:** Is 5 makeovers/day enough? Too restrictive?  
  **A:** Start at 5; adjust after user feedback.

- **Q:** Where should rooms and photos be stored once the app is online?  
  **A:** Not decided yet. For now they are saved in a folder on your own computer, behind an interface so cloud storage can replace it.

- **Q:** How do we prevent cost overruns from automated abuse?  
  **A:** Daily cap per visitor. Later: add rate limiting, better analytics.
