# RoomCove UI: shared spec

This spec covers everything that more than one page uses. Each page spec in [pages/](pages/) refers to this file rather than repeating it. Where a page spec and this file disagree, this file wins for shared behaviour, and the page spec wins for page content.

Numbers and copy here match the code as read on 2026-12-26. If the code changes, change this file in the same commit.

Source of truth in code: `web/components/*`, `web/lib/room.ts` (limits and validation), `web/lib/settings.ts` (daily caps), `web/lib/steps.ts` (AI step messages), `web/lib/plan.ts` (option budgets).

---

## 1. Product context

RoomCove takes a photo of a real room, a budget and a few answers, then shows the same room improved. It makes a short plan of costed changes in three levels (Quick refresh, Balanced, Full budget) and an AI image of the chosen plan. The visitor can save the room by its link, email the results, and see examples in the Show Room.

Voice of the UI: plain, warm and direct. Short sentences. Say what happens next. Never blame the visitor. Say "your room", not "the user". Say "estimate" for costs. Say "impression" for the AI image.

Product names: **RoomCove** (brand), **Room Studio** (the create flow, always capitalised), **Show Room** (examples).

---

## 2. Brand

Tokens live in `brand/tokens.css`. Use the tokens, never hard-coded hex in new code.

| Role | Name | Hex |
|---|---|---|
| Text, dark surfaces | Ink | `#1F2A33` |
| Background | Sand | `#F3EDE4` |
| Primary accent | Terracotta | `#C9735A` |
| Action highlight | Coral | `#E0825F` |
| Calm accent | Teal | `#3A6F79` |
| Spark | Amber | `#F2A65A` |
| Secondary text | Slate | `#6B7780` |
| Light surface | Cream | `#F7F0E2` |

- **Wordmark:** Eagle Lake (400). Shipped as outlined artwork, so it renders without the font.
- **Tagline:** Baumans (400). Also outlined in the logo.
- **Body and headings:** Inter.
- Fonts are in `brand/fonts/`.
- The logo lockup used in the header and footer is `asset-briefs/outputs/logo-variations/roomcove-logo-horizontal-tagline.png` (or the component `Wordmark`). Use `Wordmark` in code, not a raw image.

### Motion identity

The reveal and page motion follow `asset-briefs/briefs/brand-animation.md`. Motion is decorative only. Every animation has a reduced-motion version that shows the end state at once (see section 13).

---

## 3. Page frame: `RoomPage`

Every page except the about page and the carousel uses `RoomPage` (`web/components/RoomPage.tsx`). It renders, in order:

1. Skip link: "Skip to content" to `#main-content`.
2. `SiteHeader`: `Wordmark` (with tagline, responsive) and `SiteMenu`.
3. `<main id="main-content">`:
   - "Room Studio" heading (`h1`) when the page is in the studio (`step` or `studio` prop).
   - `WizardSteps` when `step` is set.
   - Sample label `<p>` when `sample` is set.
   - `before` slot above the title (used for the "Back" link on examples).
   - The title: `h2` (stage title) inside the studio, `h1` otherwise. If `titleEnd` is set, the title and that node sit on one row.
   - Intro paragraph (`intro`).
   - Children.
4. `SiteFooter`: `Wordmark` with tagline, links "About RoomCove" (`/about`) and "Room Studio" (`/start`).

Props:

| Prop | Use |
|---|---|
| `title` | Page title text. |
| `intro` | One-sentence explanation under the title. |
| `wide` | Wider column. Used by all room pages and examples. |
| `step` | 1 to 4. Shows the step bar and the "Room Studio" heading. |
| `studio` | Room page outside the stepped flow (saved room overview, edit). |
| `sample` | Text label, shown only when the result is sample output. Value: `Sample result, no AI used`. |
| `before`, `titleEnd` | Extra nodes around the title. |

The about page and the not-found pages do not use the studio props. The about page renders `SiteHeader`, its own `<main tabIndex={-1}>`, and `SiteFooter` itself.

---

## 4. Navigation

### Header

- Left: `Wordmark` with tagline.
- Right: the "Room Studio" button (`/start`, class `button small`), then a menu button.

### Menu (`SiteMenu`)

Links in this order. The Show Room link appears only when at least one example is visible.

| Label | Href |
|---|---|
| Home | `/#home` |
| How it works | `/#how` |
| What you get | `/#get` |
| Show Room | `/show-room` (conditional) |
| About | `/about` |

Behaviour:

- The menu button is labelled "Menu". It has `aria-expanded`, `aria-controls="nav"`.
- Escape closes the menu and returns focus to the menu button.
- Choosing a link closes the menu.
- On desktop, the links show inline. Below the mobile breakpoint they sit in a panel toggled by the menu button.

### Step bar (`WizardSteps`)

Four steps, always in this order:

1. Your room
2. Check the brief
3. Pick an option
4. Your redesign

Each step has a state: `done` (before the current step), `current`, or `todo`. The current step has `aria-current="step"`. The bar is a `<nav aria-label="Room steps">` with an ordered list. Each item shows its number in a circle and its name.

---

## 5. Form conventions

All forms share these rules. They come from `RoomForm.tsx`, `BriefForm.tsx` and `EmailForm.tsx`.

- Every field has a visible `<label>` with the field name. Optional fields show a small "Optional" tag after the name.
- Inputs use `noValidate`. Validation runs in code, and the server checks again.
- Errors appear under the field, in the same `<p>` with id `{field}-error`. The field gets `aria-invalid="true"` and `aria-describedby` pointing at that id.
- After a failed submit, focus moves to the first field with `aria-invalid="true"`.
- A form-level alert (`role="alert"`) holds the form-wide message. When field errors exist and there is no form message, it reads **"Check the highlighted answers above."**
- The submit button shows a working label while saving (for example "Saving…") and is disabled.
- A typed value stays in the field after a failed save.
- Numbers are text in the field until checked. Digits, commas, spaces and `$` are stripped before the number is read.

### Field limits (from `web/lib/room.ts`)

| Field | Rule | Message when broken |
|---|---|---|
| Budget | Above $0, up to $1,000,000 | "Enter a budget above $0." / "Enter a budget up to $1,000,000." |
| Ideas (what would you like to change) | Up to 2,000 characters | Field counter stops input at the limit (`maxLength`). |
| Must stay | Up to 20 items, each up to 80 characters | "List up to 20 things." / "Keep each one under 80 characters." |
| Wall name | Required, up to 40 characters | "Give this wall a name of up to 40 characters." |
| Walls | Up to 12 walls | "Add a wall" is disabled at 12. |
| Ceiling height, wall length | Optional number | Field-level message from the validator. |
| Photo | Required on create. JPG, PNG, WebP, HEIC or HEIF | "Add a photo of your room." |
| Name (email) | Required, up to 80 characters | "Add your name." / "Keep your name to 80 characters." |
| Email address | Required, up to 254 characters, plain address shape | "Add the email address to send to." / "Check this email address." |

### Defaults

- Style defaults to `DEFAULT_STYLE` (a value from `lib/room.ts`).
- Walls start as four: Wall A, B, C, D. Length empty.
- Units default to feet (`ft`). Metres (`m`) is the other choice.
- Room type, mood: empty ("Choose a room", "No preference").

---

## 6. Shared fields

### 6.1 Photo field (`PhotoField`)

- Heading text: "Your room photo".
- Empty state text: "One photo that shows as much of the room as possible. JPG, PNG, WebP or HEIC."
- Two buttons, both styled as secondary:
  - **Take a photo**: a file input with camera capture (`capture="environment"`). Hidden input, label is the button.
  - **Choose a photo** (or **Replace photo** when a photo exists): a file input without capture.
- Accepted types: `image/jpeg`, `image/png`, `image/webp`, `image/heic`, `image/heif`, `.heic`, `.heif`.
- Each file is prepared in the browser (`preparePhoto`) before it is shown or sent. While preparing, the status reads **"Preparing your photo…"**, and the submit button is disabled. When ready: **"Photo ready."**
- A photo that cannot be read shows the `PhotoError` message, or **"We couldn't open this photo. Try another one."**
- Preview: the chosen photo, or the saved photo on an edit page. Alt text: "Your room".
- Hint under the field: "Anyone with your link can see this room. Choose a photo with nobody in it and no private details."
- Choosing the same file again still works (the input value is reset).

### 6.2 Walls and sizes (`WallsField`)

- A collapsible group titled **"Wall sizes and ceiling height"** with an "Optional" tag. It opens by itself when any size is already filled in or when a size has an error.
- **Measure in:** two radio buttons, "Feet" and "Metres". Labels on lengths update (for example "Length (ft)").
- Each wall: a name field, a length field, a remove button (`×`, labelled "Remove {wall name}").
- **Add a wall** (secondary). Gives the next free letter ("Wall E" and so on). Disabled at 12 walls.
- **Ceiling height** (feet or metres to match units). One field, optional.
- Dictation buttons sit on the name, length and ceiling fields when voice input is supported.

### 6.3 Must stay (`MustStayField`)

- Label: "What must stay?" with an "Optional" tag.
- A text field with placeholder "For example: the grey sofa". Enter adds the item (it does not submit the form).
- **Add** button (secondary). Disabled at 20 items.
- Items list below the input. Each item shows its text and a remove button (`×`, labelled "Remove {item}").
- Typed text not yet added still counts when the form is saved.
- Duplicates are not added twice.

### 6.4 Speak your answers (`SpeakForm`)

Shown only when voice is enabled. Voice is enabled in sample mode, or when the Smallest AI key is set.

- Button: **Speak your answers**, with a tooltip: "Describe your room out loud and we'll fill in the form."
- Opens a popover callout titled "Speak your answers". The callout:
  - Reads the instruction aloud (unless muted): "Tap Start when you are ready. Then describe your room out loud: your budget, the room type, the style you like, the mood, and anything you would like changed. Tap Stop when you are done."
  - Pause/resume button for the spoken instruction (enabled only while it plays).
  - **Start** (starts listening; can be pressed during the spoken instruction to skip it).
  - **Stop and fill in** (enabled only while recording).
  - Status hints: "Playing the instructions…" and "Listening to your answers…".
  - Checkbox: "Don't read these instructions aloud". This is saved in a cookie, `roomcove_speak_prompt=off`, for a year.
  - Close (×) and Escape close the callout. Closing during a recording discards that recording.
- After a successful fill: the form is filled in, the message reads **"Check the answers below, then save."** and the callout closes.
- Errors (shown under the button, role `status`):
  - "Allow microphone access to speak your answers."
  - "We couldn't read that. Try again." (server did not return a form)
  - "Check your connection and try again."
- Recording never starts by itself. The visitor always presses Start.

### 6.5 Dictation (`DictateButton`, `DictationField`)

- A microphone icon button in the top-right corner of a text field.
- Label: "Dictate {field}" / "Stop dictating {field}". It uses `aria-pressed` while listening.
- Dictates one sentence in en-US. The text is added to the field (appended with a space when the field has text).
- Hidden when the browser has no speech recognition. It does not render on the server.

---

## 7. Step buttons, status and errors

### Step buttons (`StepButton`, `useStep`)

- Used for the AI steps: brief, options, redesign, and the room overview's "See the brief".
- While the step runs, the label changes to the working label (for example "Creating your redesign…") and the button is disabled.
- A status line (role `status`) shows: **"This can take a minute or two. Keep this page open."**
- A failure shows the message in the alert line (role `alert`). The visitor can try again.
- On success, the page moves to the next URL.
- The secondary style (`styles.secondary`) is used for "Try again", "Add", and similar non-primary actions.

### Messages for failed AI steps (`web/lib/steps.ts`)

| Reason | Message |
|---|---|
| Not a room | "This doesn't look like the inside of a room. Try a photo of an indoor room, with its walls and floor in view." |
| Blocked | "The AI service wouldn't work with this photo or request. Try a different photo, or change your ideas." |
| Slow | "This is taking longer than usual, so we stopped. Your answers are saved. Try again in a few minutes." |
| Failed | "Something went wrong on our side. Your answers are saved, and this didn't use up a try. Try again." |
| Room changed | "Your room changed while we were working. Reload the page and try again." |
| Busy (same room, another step running) | "We're already working on this room. Wait a minute, then reload the page." |

### Limit messages

Daily caps (see section 11) produce these messages:

- Per visitor, images: "You've used today's {5} redesigns. Your room is saved, so come back tomorrow."
- Per visitor, text (brief and options): "You've used today's {20} room briefs and options. Your room is saved, so come back tomorrow."
- Whole app, images: "RoomCove has made all the redesigns it can today. Your room is saved, so come back tomorrow."
- Whole app, text: "RoomCove has made all the room briefs and options it can today. Your room is saved, so come back tomorrow."

The numbers in brackets come from settings. They are not hard-coded text in the UI.

### Other notices

- "Sample mode has changed since this room's brief was made. Go back to your room and make a new brief." Shown when the mode changed under a room.
- "Make your room brief first." Shown when a page needs a brief that does not exist yet.
- "Keep at least one change ticked." Shown on the options page when nothing is ticked.

---

## 8. Money and options

- Money is shown as dollars with cents, from `formatCents`. Example: "$445.00".
- Option budgets (from `lib/plan.ts`) are shares of the visitor's budget, rounded down:
  - **Quick refresh** (`quick`): one third of the budget.
  - **Balanced** (`balanced`): two thirds.
  - **Full budget** (`full`): all of it.
- Option names are fixed: "Quick refresh", "Balanced", "Full budget".
- Each option has a summary sentence from the AI, then a list of changes. Each change has a title, a short reason and a price. Moves are shown as "Move the {item} {place}" with the price "Free".
- Totals: "Estimated total". Remaining: "Left of your {budget} budget".
- Costs are always labelled as estimates: "Costs are estimates, not shop prices."

---

## 9. `Changes` list

Used on the options page (with tick boxes) and the result page (read only).

- An ordered list of items. With tick boxes, each item is a `<label>` wrapping a checkbox, the title (bold), the reason (small) and the price.
- Without tick boxes, the same content sits in a plain `<div>`.
- Moves come after items.
- A "Good to know" list (`aria-label="Good to know"`) follows when the option has notes.

---

## 10. Before and after viewer (`ExampleViewer`, `BeforeAfter`)

Used on the result page and on each example page.

- Three tabs: **Before**, **After**, **Slider**. Default tab: Slider.
- Tabs are a `tablist`. Arrow keys move between tabs, Home goes to the first and End to the last. Only the selected tab is in the tab order.
- All three views fill the same frame, so nothing moves when the tab changes. The frame keeps the photo's aspect ratio.
- The **Slider** view is a comparison slider between the two photos. Label: "Compare before and after: {title}".
- An enlarge button (icon, labelled "Enlarge the picture" / "Shrink the picture") switches between the normal height (50% of the screen height by default) and the large height (75%). The large view is a dialog (`role="dialog"`, `aria-modal`) labelled "{title}, enlarged". Escape or a click on the backdrop closes it.
- Images are plain `<img>` tags. Photos are never sent through an image optimiser (they are private).

Example pages use the same viewer with a taller normal height (80%).

---

## 11. Daily limits (what the visitor is told)

Values come from `web/lib/settings.ts`, overridable by environment variables. Defaults:

| Step | Per visitor per day | Whole app per day |
|---|---|---|
| Redesign image | 5 | 20 |
| Brief and options (text) | 20 | 80 |

There is also a per-IP cap on rooms, images and text (defaults 10 rooms, 10 images, 40 text, per day). When a step fails for an AI reason, the try is given back. The visitor sees "this didn't use up a try" in the failure message.

Never show the caps as a counter on the page unless a spec says so. The limit appears only when it blocks the visitor.

---

## 12. Show Room carousel (`ShowRoomCarousel`)

- A stack of room cards. The front card shows the "after" image. A divider sweeps across to reveal the "before" image, then the next room comes forward.
- Each card: title and one-line summary, plus "Before" and "After" tags.
- Controls: previous and next buttons (labelled "Previous room" and "Next room"), a list of room names ("Choose a room", current one marked with `aria-current`), and a Pause/Play button for the animation.
- Choosing a room (click, tap, drag more than 40px, or arrow keys) brings that room to the front. The animation then rests.
- Auto mode swaps rooms by itself. It rests when:
  - the carousel is off screen,
  - the tab is hidden,
  - the mouse is over it,
  - keyboard focus is on the stack or a control (except Play),
  - the visitor pressed Pause.
- Reduced motion: the sweep is turned off in CSS, so the rooms change without animation.
- Coming back from an example with `#{id}` in the address starts at that room.
- A live region (`aria-live="polite"`) announces the room name when the animation is off.
- The region has `aria-roledescription="carousel"` and the label "Example rooms".

---

## 13. Motion and reduced motion

- `useMotionPreference` reads the visitor's reduced-motion setting. Animations check it first.
- With reduced motion:
  - Decorative loops stop.
  - Reveal animations show their end state at once.
  - The carousel does not sweep.
- Every animation animates `transform` and `opacity` only, so it stays smooth.
- Motion never carries information. Removing all motion must not remove any content or action.

---

## 14. States

Every page spec lists its own states. These rules apply everywhere:

- **Loading (page):** the page shell renders at once. Data-driven parts show their empty state rather than a spinner, unless a step is running.
- **Loading (AI step):** button label changes, status line says it can take a minute or two, the page stays open.
- **Empty:** a short sentence, one illustration (`BrandIllustration state="empty"`), one button to the next useful page.
- **Saved:** `BrandIllustration state="saved"` with a heading and one sentence (used on the result page).
- **Error (form):** field messages plus the form alert.
- **Error (page):** a not-found page (section 16 and the page specs).
- **Sample mode:** a visible label, "Sample result, no AI used", on every page that shows sample output. Sample results are never mixed with real ones.

---

## 15. Accessibility requirements

These apply to every page. They are not optional.

- One `h1` per page. Studio pages use the "Room Studio" `h1` and the stage title as `h2`.
- The skip link goes to `#main-content`, and the main element has that id. The about page's `main` has `tabIndex={-1}`.
- Every control has a visible label or an `aria-label`. Icon-only buttons have a label and a `title`.
- Focus is always visible. Do not remove outlines without a replacement.
- Errors are announced: field errors by association, form errors by `role="alert"`, status by `role="status"`.
- Tab components follow the tab pattern (arrow keys, Home, End, roving tab index).
- Dialogs trap focus and close on Escape.
- Touch targets are large (the big button class). Mobile is a target: the Loom and the judge test on a phone.
- Colour is never the only signal. Selected options also use text and a filled radio.
- Photos have alt text: "Your room", "Your room now", "Your room redesigned", or the example's own alt text.
- Text meets contrast on Sand and Cream backgrounds. Check Slate text against Sand before use.

---

## 16. Not-found pages

- Global: "We couldn't find this page" with "Check the address, or start with a room of your own." and a Room Studio button. Uses `RoomPage` (no studio props), with `BrandIllustration state="empty"`.
- Room: "We couldn't find this room" with "Check that you have the whole link, or start a new room." and a Room Studio button.
- Unknown example slugs and unpublished examples in production answer 404.

---

## 17. Copy rules

- Sentence case for headings and buttons, except product names.
- Buttons start with a verb or name the next place: "Save my room", "See my options", "Create my redesign", "Email my images", "Pick another option", "Try again".
- Say "room", "photo", "options", "redesign". Avoid "generate", "model", "prompt", "pipeline" on visitor-facing pages. The Show Room's "What RoomCove sent to the AI" section is the one exception, and it is explained in plain words.
- Costs: "estimate". Images: "impression", "not a drawing to scale".
- The AI is named as "the AI" in visitor copy. Do not name the vendor on visitor pages.
- Numbers as numerals with a $ sign for money.
- No exclamation marks in system messages.

---

## 18. Shared build prompt

Paste this at the start of any UI build task, then add the page spec.

```
You are building part of the RoomCove web app (Next.js App Router, TypeScript, CSS modules).

Read docs/ui/shared.md first. Follow it for layout (RoomPage), navigation, form rules, limits, error messages, the before/after viewer, the carousel, motion, accessibility and copy. Do not restate those rules in code comments.

Use the brand tokens in brand/tokens.css. Do not add new colours or fonts.

Keep the copy exactly as written in the spec. Keep the limits exactly as in web/lib/room.ts. Read those limits from the code; do not hard-code a second copy.

Every page must work at 375px wide, support keyboard use and reduced motion, and show its empty, loading, error and sample states where the page spec lists them.

Do not change server routes or AI steps for a UI task. Do not commit. Run `npm test` and `npx tsc --noEmit` in web/ and report the results.
```

