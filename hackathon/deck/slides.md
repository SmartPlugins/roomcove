# RoomCove: slide deck

Source for the hackathon slides. Each slide has its on-slide text and speaker notes. Figures come from the code and the docs. Where something is not built or not tested yet, the slide says so.

Diagrams to place on the slides are in [docs/architecture/diagrams.md](../../docs/architecture/diagrams.md).

---

## 1. RoomCove

**Your room, reimagined. Live it!**

Upload a photo of any room, set a budget, and get back a photorealistic redesign and a costed list of changes, all within budget.

*Notes: One line for the problem and one for the promise. Show the brand reveal if time allows (13 seconds, silent).*

---

## 2. The problem

- Landlords want low-cost staging before they list or accept a tenant.
- Home sellers need to picture staging before buyers see it.
- Enthusiasts and designers want costs before they commit.
- Everyone struggles to picture what a room could become.

*Notes: Name the user. The product is for people who must decide what to change, and what it will cost, before they spend anything.*

---

## 3. What RoomCove does

1. Upload one photo (JPG, PNG, WebP or HEIC) from a phone or a computer.
2. Say the budget, a style and any ideas. Mark what must stay.
3. Check the **room brief** the AI wrote from the photo, and correct it if needed.
4. Pick one of **three costed options**: Quick refresh, Balanced, Full budget. Untick anything you don't want.
5. See the **redesigned room** with a before/after slider, the change list and the total.

*Notes: Show the Room Studio form on a phone, then the result page.*

---

## 4. How it works: the pipeline

```
Photo + answers
  → 1. Room brief        AI reads the photo and your answers; code checks the fields
  → you check it        correct the summary
  → 2. Three options     AI writes moves and costed changes; code adds costs and trims to budget
  → you pick            tick or untick items
  → 3. Redesign image   AI edits the photo from the chosen list; walls, windows, doors stay
  → Result              before/after slider, change list, total
```

*Notes: The key idea is "list first, picture second". The AI writes the list of changes first, and the image is made from that same list, so the picture matches the costs.*

---

## 5. AI capabilities we use

| Capability | What it does in RoomCove | Model or service |
|---|---|---|
| Vision: room brief | Reads the photo and the answers into one structured brief | n8n brief workflow |
| Text and vision: options | Writes three ranked, costed option sets | Google Gemini, called through the n8n ask workflow |
| Image editing | Redraws the same room with the chosen changes | Gemini image model, called through the n8n image workflow |
| Speech to text (voice entry) | Turns a spoken description into form fields | Smallest AI Pulse Pro |
| Text extraction (voice entry) | Maps the transcript to budget, room type, style and mood | Google Gemini, through the n8n ask workflow |

*Notes: Say which parts are AI and which are code. Code does the arithmetic, checks the AI's output, and keeps the total under budget. The AI never sets the budget.*

---

## 6. Guardrails: AI output is checked, not trusted

- **Budget is code's job.** Costs are added in whole cents. Lowest-ranked paid items are dropped until each option fits.
- **Wall sizes check fit.** An item too wide for its wall is replaced with the closest one that fits, or dropped, and a note says so.
- **Must-stay items are protected.** An item that would replace something the visitor kept is dropped.
- **Malformed AI replies are retried once,** with the problems listed. A failed step does not use up a try.
- **Photos are shrunk and stripped of location data** before they are saved.
- **API keys stay on the server.** Only server code reads them.

*Notes: The judging criteria ask for "smart use of AI doing real work". This slide is where that claim is shown: AI makes the plan, and code makes sure it is affordable and fits.*

---

## 7. Feature list

| Feature | What the visitor gets | Status |
|---|---|---|
| Room photo | One photo, from camera or file | Built |
| Ideas and budget | Budget, style (default: match my room), mood, ideas, what must stay | Built |
| Wall sizes | Optional length of each wall and ceiling height | Built |
| Room brief | Summary they can correct | Built; real AI not yet checked on three rooms |
| Three options | Costed options within budget, with free furniture moves | Built; real AI not yet checked |
| Redesigned image | Same room, chosen changes, walls and windows kept | Built; tried with real AI on three rooms |
| Result page | Before/after slider, change list, total, amount left | Built |
| Limits and errors | Daily caps, friendly messages | Built |
| Show Room | Examples of real results, with the request and what the AI got wrong | Built; published examples to follow |
| Voice entry | Speak the room details into the form | Built |
| Email the plan | Two pictures and the option by email | Built; n8n workflow not yet live |
| Shareable plan link | Anyone with the link can view | Planned (Phase 2) |
| Assistant chat, changes through chat | Ask for "warmer, keep my sofa" | Planned (Phase 2) |
| Real shop products | Items from named shops | Planned (Phase 1) |
| AR and floor plan | Furniture in a live camera view; a drawing from wall sizes | Planned (Phase 3) |

*Notes: Be honest about status. Judges reward a working product over a long list. Lead with what works end to end.*

---

## 8. Architecture on one slide

- **Next.js app** (`web/`): pages, API routes and server rules in one codebase, planned for Vercel.
- **Providers behind interfaces:** the brief, options, image and speech services can each be swapped.
- **n8n** holds the brief rules and the image workflow when their webhooks are set, and the email workflow.
- **Storage** saves rooms on the server. It sits behind an interface, so cloud storage can replace it before launch.

*Notes: Show the system context diagram from docs/architecture/diagrams.md, section 1.*

---

## 9. Demo flow (about 90 seconds)

1. Open the app on a phone. Upload a room photo.
2. Set a budget and a style. Speak one idea (voice entry).
3. Check the brief. Correct one line.
4. Compare the three options. Untick one item and watch the total change.
5. Open the result: the before/after slider, then the change list.

*Notes: Use one real room that has been tested. Keep a backup screen recording in case the live AI call is slow.*

---

## 10. Responsible use and limits

- Images are labelled as an impression, not a drawing to scale. Costs are labelled as estimates.
- Daily caps protect the budget: images 5 per visitor and 20 for the app; text steps 20 and 80.
- Links are hard to guess, and the upload screen says anyone with the link can open the plan.
- Open question: how long photos are kept. Proposed 30 days after the last visit.

*Notes: Mention that a redesign may keep the layout only roughly, and that the restyle-only fallback exists if testing shows walls or windows moving.*

---

## 11. Status and next steps

- **Working:** the full path from photo to result, on the computer; the image step on three real rooms.
- **Being checked:** real AI for the brief and the options; the three-room test.
- **Next:** publish a Show Room example; deploy to Vercel with cloud storage; sharing link (Phase 2).

*Notes: Say what is done, what is being checked, and what comes next, in that order.*

---

## 12. Thank you

**RoomCove. Your room, reimagined. Live it!**

Live link: add when deployed.
Demo video: add the Loom link.

*Notes: End with the live link and the phone demo.*
