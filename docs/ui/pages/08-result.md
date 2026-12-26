# Room Studio, step 4: your redesign (`/room/[id]/result`)

**Purpose:** show the redesign, the changes, the estimate, and let the visitor keep, email or retry.
**Entry:** step 3 "Create my redesign".
**Exit:** "Pick another option" (`/options`), "Try again" (stays here), the email form.

## Layout

- `RoomPage wide step={4}`. Title "Your room, reimagined". Intro: "{Option name}: {summary}".
- Two columns:
  - Left: `ExampleViewer` with Before ("Your room"), After and Slider. Hint: "This image is an impression, not a drawing to scale."
  - Right, section "Your changes": `Changes` (read only), "Estimated total", "Left of your {budget} budget", hint "Costs are estimates, not shop prices."
- Email section "Email me these" (`EmailForm`), shown only when email is configured and not in sample mode. Fields: "Your name", "Send to this email", checkbox "Include the brief (the room summary and what we assumed)". Button "Email my images". Success: "Sent to {email}. Check your inbox."
- Saved block: the saved illustration, heading "Your redesign and plan are saved", text "Keep this room's link to return to your image and changes."
- Actions:
  - "Pick another option" (link, big).
  - "Try again" (secondary). Working label "Trying again…". Hint: "Try again makes a new image of the same changes. It counts as one of today's redesigns."
- Technical brief section: shown only when the technical flag is on. Never shown to visitors in production.

## States

- Sample mode: sample label, no email form.
- Redirect: no redesign yet, goes to `/options`.
- Email failure: "We couldn't send the email. Try again." or the connection message.
- Try again failure: shared messages.

## Build prompt

```
Build the result page per docs/ui/pages/08-result.md and shared.md sections 8, 9 and 10. Show the email form only when email is configured and not sample. Keep the technical section behind its flag.
```
