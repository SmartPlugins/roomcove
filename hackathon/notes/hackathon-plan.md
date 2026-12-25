# Hackathon plan

Event details moved out of the product documents on 25 December 2026. The product is described in the [feature plan](../../docs/features/feature-plan.md).

## Event and deadline

- Built for the Outskill AI Orchestrator hackathon.
- The submission is due Sunday 27 December at 11:30 PM EST.

## Judging criteria

- A clear, real problem
- Works and is live end to end
- Smart use of AI doing real work
- Clean design
- A demo video that works on a phone

## Submission checklist

- [ ] Live product link (openable by anyone)
- [ ] Loom video, up to 5 minutes
- [ ] The plan doc with the build prompt. It must include one even though the app is no longer built in Lovable

## Schedule

Phase 0 in [docs/features/phase-0.md](../../docs/features/phase-0.md) is now the build for this event; later-phase features in this schedule wait.

Times are EST. Following the hackathon slide's advice, each prompt changes one thing. The app is now built with Next.js, so the prompt numbers only show the order of the work. They refer to the earlier [step-by-step Lovable prompts](../../docs/plan/lovable-build-prompts.md), kept for reference.

1. **Friday evening: test the risky part (prompt 0).** Run three real room photos through the image edit, asking it to move furniture. If walls or windows keep changing, decide on the Bill Splitter fallback now.
2. **Saturday morning: makeover with a plain form (prompts 1 to 3).** Photos, wall sizes, preferences and budget in; change list and image out. After prompt 3 the app works from start to finish and could be submitted.
3. **Saturday afternoon: assistant (prompts 4 and 5).** Put the chat in front of the form, then add changes through chat.
4. **Saturday evening: slider, caps and error messages (prompts 6 and 7).** Finish with a full run on a phone.
5. **Sunday morning: plan link, sample room and phone handoff (prompts 8 to 10).** Stop adding features at 2 PM, finished or not.
6. **Sunday afternoon: ship.** Publish, open the link signed out, and record the Loom.
7. **Sunday by 8 PM: submit.** This leaves 3.5 hours spare before the 11:30 PM deadline.

Building the form first means there is a working product to submit even if the assistant takes longer than planned.

## What to cut first if time runs short

- The scope is tight. If Saturday runs late, cut the phone handoff (prompt 10) first. The portal still works in a phone's browser.
- For the event, the entry was framed as one core feature, the assistant-led makeover, and two small ones: the phone handoff and the shareable plan. The earlier plan named the before/after slider and the shareable plan link as the two small features.
- AR preview was the only stretch goal, if time allowed.
- SMS was only to be added if time allowed.

## Fallback idea

If the image edit keeps changing walls or windows, switch the entry to Bill Splitter. The older documents disagree on when to switch: `decisions.md` said both "If walls move > 10% of the time, we activate the fallback plan" and more than 20%. This is how `decisions.md` described it:

**When to pivot:** If the wall-preservation constraint fails (walls move > 20% of the time).

**What is Bill Splitter?**
- Simpler product: upload photo → get costed list of furniture/decor ideas
- NO redesigned image (removes the hard AI constraint)
- Same cost breakdown and sharing
- Faster to implement

**Link:** See [parked/bill-splitter.md](../../parked/bill-splitter.md) for details.

**Decision criteria:**
- Test RoomCove on 3 real photos
- If walls stay in place on 80%+ of tests → ship RoomCove
- If walls stay in place on <80% of tests → switch to Bill Splitter before submission

## Demo and video notes

- The demo followed the visitor steps in the [feature plan](../../docs/features/feature-plan.md#how-it-works-for-a-visitor), then called the "Demo story".
- The sample room lets judges open a saved result without a photo.
- Leave enough AI credits for the judges.
- Still to settle: which three room photos will be used for the video?

## Hackathon-only technical choices

- **Next.js on Vercel:** the build decision since 25 December. It replaces Lovable, which was chosen first because the deadline was tight.
- **Style:** accepted in the form but not used in the AI prompt yet, because the deadline was tight.
- **No login:** fits the hackathon scope.
- **n8n:** skipped for the hackathon; designs are stored by the app.
- **AR:** left out because of the higher risk of bugs before the submission deadline, and because judges value "works end-to-end" over "has the coolest feature".
- **Voice intake:** left out as not critical for judges, with a tight deadline.
- **Daily cap:** keeps a hackathon demo from running up costs. Tracking by cookie or IP can be spoofed, which was acceptable for a demo. The event doesn't have enough traffic to test whether 5 a day is right.
- **Lovable account:** the free tier was noted as enough for the hackathon.

## Reference slides

In [../pre-res/](../pre-res/):

- `ProductIdeas.png`: the list of products to pick from. RoomCove is "AI Interior Makeover".
- `ship-stages.png`: plan, build and ship steps, including "One core feature, two small", "Fix one thing per prompt" and "Record a Loom, up to 5 minutes".
- `judge-criteria.png`: a placeholder for the missing image `261224-121918.webp`.
- `submit-qualify.png`: a placeholder for the missing image `261224-121854.webp`.

## Where each item came from

These are the original lines that were moved or reworded, by source file. Paths and links are as they were in the source.

### `docs/plan/plan.md`

````text
## Stretch (only one, if time)
- n8n runs the generation, saves the design, and sends an email with the plan link when it's ready. SMS is optional and only added if time allows, because it needs an extra account.
- Each visitor gets a credit cap so the demo can't run up costs.
- If the walls or windows keep changing, fall back to Bill Splitter as the product.
## Judging criteria (from the hackathon brief)
- A clear, real problem
- Works and is live end to end
- Smart use of AI doing real work
- Clean design
- A demo video that works on a phone
## Submission checklist
- Live product link (openable by anyone)
- Loom video, up to 5 minutes
- This plan doc with the build prompt
- Deadline: Sunday 27 Dec, 11:30 PM EST
````

### `docs/plan/lovable-build-prompt.md`

````text
**Limits:** cap each visitor at a small number of makeovers per day so the demo can't run up costs. Show a friendly message when the limit is reached.
````

### `docs/plan/lovable-build-prompts.md`

````text
| Prompt | Builds | When (EST) |
| --- | --- | --- |
| 0 | Image editing test | Friday evening |
| 1 | Room form | Saturday morning |
| 2 | Rearrangement and costed list | Saturday morning |
| 3 | Redesigned image | Saturday morning |
| 4 | Assistant | Saturday afternoon |
| 5 | Changes through chat | Saturday afternoon |
| 6 | Before/after slider | Saturday evening |
| 7 | Usage caps and error messages | Saturday evening |
| 8 | Shareable plan link | Sunday morning |
| 9 | Sample room | Sunday morning |
| 10 | Continue on your phone | Sunday morning |
Prompt 10 comes last because it is the first feature to cut if time runs short.
**Check:** run three real room photos, with an instruction that moves the largest piece of furniture to another wall. Compare the walls, windows and doors in each pair. Write down the best model and the credits used per image. If the structure keeps changing with every model, decide on the Bill Splitter fallback now.
At this point the app works from start to finish and could be submitted.
- Check the remaining Lovable credits, and leave enough for the judges.
````

### `docs/features/feature-plan.md`

````text
RoomCove turns a room photo and a budget into a redesign you can afford. The submission is due Sunday 27 December at 11:30 PM EST.
## Demo story
The core is the assistant-led makeover. The two small features are the phone handoff and the shareable plan. The "Later" items wait until the main product works.
| Sample room | Should | A saved result that judges can open without a photo |
Times are EST. Following the hackathon slide's advice, each Lovable prompt changes one thing.
1. **Friday evening: test the risky part.** Run three real room photos through the image edit, asking it to move furniture. If walls or windows keep changing, decide on the Bill Splitter fallback now.
2. **Saturday morning: makeover with a plain form.** Photos, wall sizes, preferences and budget in; change list and image out.
3. **Saturday afternoon: assistant.** Put the chat in front of the form, then add changes through chat.
4. **Saturday evening: slider, caps and error messages.** Finish with a full run on a phone.
5. **Sunday morning: plan link, sample room and phone handoff.** Stop adding features at 2 PM, finished or not.
6. **Sunday afternoon: ship.** Publish, open the link signed out, and record the Loom.
7. **Sunday by 8 PM: submit.** This leaves 3.5 hours spare before the 11:30 PM deadline.
Building the form first means there is a working product to submit even if the assistant takes longer than planned.
- **The scope is tight.** If Saturday runs late, cut the phone handoff first. The portal still works in a phone's browser.
- **Chat uses more credits.** Lovable lists a [4-credit monthly AI grant](https://docs.lovable.dev/features/ai), then uses general credits. When those end, AI requests fail. Friday's test should record the credits used per makeover, which sets the caps.
- [ ] Which three room photos will be used for the test and the video?
````

### `docs/architecture/architecture.md`

````text
- Prevents demo cost overruns
RoomCove uses **Lovable's built-in AI connector**, so no custom backend is required during the hackathon. The app:
(If extended beyond hackathon, a Node/Express or Python backend could replace Lovable's storage with a persistent database like Supabase or Firebase.)
| Walls/windows/doors must stay in place | Ensures "same room" feeling | If this fails consistently, pivot to Bill Splitter (simpler app) |
| Daily credit cap | Demo cost control | Show "Come back tomorrow" message |
- **Daily caps:** per-visitor, tracked by browser cookie or IP (simple; can be spoofed but acceptable for demo)
4. If walls keep moving, pivot to Bill Splitter
## Future extensions (post-hackathon)
````

### `docs/architecture/decisions.md`

````text
**Justified because:** The hackathon deadline is tight (27 Dec). Lovable gets us from zero to a working, published product in time for judging. If we built custom, we'd spend weeks on boilerplate and lose time on the core value (AI room redesign).
**Alternative considered:** Next.js + React frontend + Node backend. Rejected: too slow for the deadline, would require Vercel + database setup.
**Fallback:** If testing shows this fails on real photos, pivot to [Bill Splitter](../../parked/bill-splitter.md)—a simpler product that just lists furniture/decor ideas without the redesigned image.
2. We test on three real room photos (bedroom, kitchen, living room) before submission
3. If walls move > 10% of the time, we activate the fallback plan
- For a hackathon demo, we want to control costs
- Track via browser cookie or IP address (simple, good enough for a demo)
- Hackathon deadline is tight
- MVP validates the core concept (upload → redesign → list changes)
- Style can be added in a post-hackathon v2
- Fits hackathon constraints (MVP scope)
- **Trade-off:** Adds complexity; not needed for MVP (can store designs in Lovable directly)
- MVP (hackathon): Skip n8n, store designs in Lovable
- v2 (post-hackathon): Add n8n for email delivery + persistent design storage
**If it fails:** We have a decision point—ship with the wall-preservation feature (risk broken UX) or pivot to Bill Splitter (simpler, no image generation).
## Why not add AR preview in the MVP?
**Decision:** Make AR a stretch goal; don't include in the initial submission.
**Why:**
- MVP is: upload photo → AI redesign → change list → share
- Higher risk of bugs before submission deadline
- Judges value "works end-to-end" over "has the coolest feature"
- **Future:** If the MVP ships successfully, AR is a natural second feature
## Why not include voice intake in the MVP?
- MVP validates the core product (photo → redesign → plan)
- Nice-to-have, not critical for judges
- Hackathon deadline is tight
| No login required | Lower friction, hackathon scope |
| Shared links are unguessable (UUID) | Prevents casual discovery, good enough for MVP |
| Daily cap tracked by cookie/IP | Simple; acceptable for a demo (can be spoofed) |
## Fallback: Bill Splitter
**When to pivot:** If the wall-preservation constraint fails (walls move > 20% of the time).
**What is Bill Splitter?**
- Simpler product: upload photo → get costed list of furniture/decor ideas
- NO redesigned image (removes the hard AI constraint)
- Same cost breakdown and sharing
- Faster to implement
**Link:** See [parked/bill-splitter.md](../../parked/bill-splitter.md) for details.
**Decision criteria:**
- Test RoomCove on 3 real photos
- If walls stay in place on 80%+ of tests → ship RoomCove
- If walls stay in place on <80% of tests → switch to Bill Splitter before submission
## Post-hackathon priorities
If RoomCove advances:
  **A:** Start at 5; adjust after user feedback. Hackathon doesn't have enough traffic to test.
  **A:** Lovable for MVP (simpler). Post-hackathon: move to Supabase for scalability.
  **A:** Daily cap per visitor. Post-hackathon: add rate limiting, better analytics.
````

### `docs/tech/installation.md`

````text
RoomCove is built in **Lovable**, a no-code web app builder with integrated AI. There is no local development environment to set up during the hackathon—the app is built and hosted directly in Lovable.
- Lovable account (free tier works for the hackathon)
## For automation / backend (optional, post-MVP)
- If this persists, consider pivoting to Bill Splitter (simpler product)
- [ ] Demo works on a phone
Once all criteria pass, your app is ready to submit! 🎉
````

### `docs/tech/structure.md`

````text
| `hackathon/pre-res/` | Reference only | Judging criteria, submission stages; not part of project structure |
````

### `README.md`

````text
Built for the Outskill AI Orchestrator hackathon.
| AR furniture preview | Stretch | Model-viewer integration if time allows |
## Submission status
Built for the **Outskill AI Orchestrator Hackathon** (deadline: 27 Dec, 11:30 PM EST)
**Judging criteria:**
- Clear, real problem ✓
- Works end-to-end and is live
- Smart use of AI doing real work
- Clean design
- Working demo video (phone view)
- [ ] Demo video recorded (Loom, up to 5 min)
- `hackathon/pre-res/` – reference slides from the hackathon course
- **Wall preservation:** Constraint ensures "same room" feeling in AI output; fallback product if this fails
- **Daily credit cap:** Prevents demo cost overruns; friendly UX when limit is reached
````
