# RoomCove: plan and build prompt

Submission document for the Outskill AI Orchestrator hackathon. Draft for review. Add the live product link and the Loom link before submitting.

## What it is

RoomCove takes one photo of a room, a budget and a few answers, and shows a costed redesign of that same room. The visitor checks an AI-written room brief, picks one of three costed options, and sees a before-and-after slider, a list of changes and the total.

## The problem

Landlords, home sellers and designers have to decide what to change in a room before they spend anything. Today they guess, or pay for a staging visit before they know the cost. Picturing a room's future is hard, and a wrong guess costs money.

## The plan

**Core feature:** photo to redesign. One room photo, a budget and answers go in. A room brief, three costed options and a redesigned image come out, with the list of changes and the total.

**Small features:** voice entry (speak the room details into the form) and the Show Room (examples of real results, with the request and what the AI got wrong).

**Built with AI doing real work:** the AI reads the photo and writes the room brief, writes the three options, and draws the redesigned image. Code checks everything the AI writes: it adds the costs, keeps each option within budget, drops items that do not fit their wall, protects the items the visitor said must stay, and rejects a photo that is not an indoor room.

**Not in this entry:** the assistant chat, shareable plan link, real shop products, AR and floor plan. These are later phases.

## Architecture

- **Web app:** Next.js in `web/`, planned for Vercel. Pages, API routes and server rules in one codebase.
- **AI steps:** each runs through an n8n workflow, which calls Google Gemini. The brief, options, image and voice-entry steps each have their own webhook. Full diagrams are in [docs/architecture/diagrams.md](../../docs/architecture/diagrams.md).
- **Storage:** rooms are saved on the server behind an interface. Cloud storage is needed before the app is deployed.
- **Keys:** API keys are read only by server code.

## Build prompt

Use this prompt to rebuild the app from scratch.

> Build a Next.js web app called RoomCove. A visitor uploads one room photo, gives a budget and some answers, and gets a costed redesign of that same room. Build it mobile-first.
>
> **Brand.** Use the colours and fonts in `brand/tokens.css` and `brand/slides-theme.md`. The wordmark is the outlined logo artwork, and the tagline "Your room, reimagined. Live it!" is the outlined tagline artwork. Body text is Inter. Use one accent colour per view.
>
> **Screens and steps, in this order:**
> 1. **Room photo.** Accept one JPG, PNG, WebP or HEIC photo from the camera or a file. Shrink it to 1600 pixels on the long side, remove location data, and save it to a private session. The session address uses a long random ID, and the server checks it on every read and write.
> 2. **Ideas and budget.** Collect room type, budget (required), style (default "Match my room"), mood, ideas in the visitor's words, and what must stay. Optionally collect wall lengths and ceiling height. Save the answers with the session.
> 3. **Room brief.** An AI step reads the photo and the answers, and returns one JSON brief: room type, fixed features, items (with what must stay), look, what to avoid, and assumptions. Show the brief as a plain summary the visitor can correct. Code checks each field. Budget, wall sizes and what must stay are copied from the form, never rewritten by the AI. If the photo is not an indoor room, stop with a friendly message asking for a room photo.
> 4. **Three options.** An AI step writes three options from the brief: Quick refresh (about a third of the budget), Balanced (about two thirds) and Full budget. Each option has furniture moves, which are free, and a ranked list of changes with estimated costs. Code adds the costs in whole cents and drops the lowest-ranked paid items until each option fits. An item wider than its wall is replaced by the closest one that fits, or dropped, with a note. An item that would replace something that must stay is dropped. Never plan an idea that is not realistic for the room, such as a pool in a living room. The visitor can untick any item, and the total updates before the image is made.
> 5. **Redesigned image.** An AI step edits the original photo to show only the option the visitor picked, without the items they unticked. Same view, framing and daylight. Walls, windows and doors do not move. Only the picked option gets an image.
> 6. **Result.** A before-and-after slider (works by touch, mouse and keyboard), the moves, the changes with costs, the total and what is left of the budget. Label costs as estimates and the image as an impression, not a drawing to scale. The visitor can pick another option or try the image again.
> 7. **Limits and errors.** Limit images to 5 per visitor per day and 20 for the whole app per day. Limit text steps to 20 per visitor and 80 for the app. Show a friendly message for each failure. A failed AI step does not use up a try. Keep the visitor's work when a step fails.
> 8. **Show Room.** A gallery of real results, each with the request and what the AI got wrong, plus an example page per room. Show only checked results, labelled with the model that made them. Publish an example only when its photo may be used.
> 9. **Voice entry.** The visitor speaks the room details once. A speech-to-text service turns the speech into text, and an AI step maps the text to budget, room type, style and mood. The visitor checks the fields before saving.
>
> **AI calls.** Route every AI step through an n8n webhook, with a shared secret header. The brief, ask (options and voice text), image and email steps each have their own webhook URL in the environment settings. Never call an AI provider directly from the app.
>
> **Out of scope for this entry:** assistant chat, shareable plan link, real shop products, AR and floor plan.
>
> **Done when:** a phone visitor can run steps 1 to 6 from start to finish, the costs stay within budget, and the image keeps the walls, windows and doors in place.

## Step-by-step build prompts

These are the step prompts used to build the app, one step at a time. Paste one, do its check, and move on only when the check passes. The first build used Lovable. The app that was submitted is the Next.js version, which uses the same steps and features, but the AI steps run through n8n with Gemini instead of Lovable's built-in AI.

| Prompt | Builds | In this entry |
| --- | --- | --- |
| 0 | Image editing test | Yes, as the risk test before building |
| 1 | Room form | Yes |
| 2 | Rearrangement and costed list | Yes |
| 3 | Redesigned image | Yes |
| 4 | Assistant | No, later phase |
| 5 | Changes through chat | No, later phase |
| 6 | Before/after slider | Yes |
| 7 | Usage caps and error messages | Yes |
| 8 | Shareable plan link | No, later phase |
| 9 | Sample room | No, later phase |
| 10 | Continue on your phone | No, later phase |

Replace anything in [square brackets] before you paste.

### Prompt 0: image editing test

Use a separate project for this test.

```text
Build a single test page. I upload one room photo and type an instruction. Use the AI image editing model to edit the uploaded photo with that instruction, and show the original and the edited image side by side. Always add this to the instruction: "This is the same room from the same camera position. Do not move, resize, add or remove any wall, window, door, ceiling or built-in fixture. Only furniture, decor, textiles, lighting and wall colour may change." Let me choose between the available image editing models. No sign-in and no other features.
```

**Check:** run three real room photos, with an instruction that moves the largest piece of furniture to another wall. Compare the walls, windows and doors in each pair. Write down the best model and the cost per image. If the structure keeps changing with every model, repeat the test asking only for new wall colour, textiles, lighting and decor. If that works, use restyle-only mode in Prompt 3.

### Prompt 1: room form

```text
Build a web app called "RoomCove". It helps someone redesign a room to suit their taste, wall sizes and budget. In this step, build only the form and save what is entered. Do not add AI yet.

Look: clean and modern, lots of white space, one accent colour, large readable type. Design for phones first, then computers.

Brand: the logo wordmark uses Eagle Lake Regular (400). The line "Your room, reimagined. Live it!" uses Baumans Regular (400). Use the real fonts, and Inter for all other text. The favicon is the room-cube mark without text. Use the transparent logo files I attach. Main brand colours: Ink #1F2A33, Sand #F3EDE4, Terracotta #C9735A, Coral #E0825F, Teal #3A6F79, Amber #F2A65A.

The form collects:
- Room type: living room, bedroom, kitchen, dining room, home office, other.
- One to four photos. The visitor marks one as the main photo. Before uploading, shrink each photo to at most 1600 pixels on the long side and remove its location data.
- The length of each wall and the ceiling height. Start with four walls, named Wall A to Wall D, and let the visitor add, remove or rename walls. Offer feet or metres. Sizes are optional.
- Purpose: renting it out, selling it, living here.
- Style: "Match my room" (the default), Scandinavian, Modern, Boho, Minimal, Traditional, or "surprise me".
- Mood: warm, cool, bright, cosy, calm.
- What must stay, as free text.
- Budget in US dollars.

Only the main photo and the budget are required.

Save each room as a session in the app's database, with its photos in file storage. Give each session a long random ID, and use it in the page address so that reloading keeps the visitor's work. There is no sign-in. All reads and writes must go through server code that checks the session ID, so nobody can list other people's sessions or photos.

Under the photo upload, show: "Anyone with your link can see this room. Avoid photos that show people or private details."
```

**Check:** fill in the form on a phone, reload the page, and confirm that everything is still there.

### Prompt 2: rearrangement and costed list

```text
Add a "Makeover my room" button to the form. In server code, send the photos and the form answers to the AI and ask for a redesign plan.

The plan has two parts:
1. Rearrangement: up to four moves of furniture already in the room. Each has what to move, where to, and a one-line reason. Moves cost nothing.
2. Changes: five to eight things to buy or do, ranked by how much difference they make for the money. Each has a title, a one-line reason, an estimated cost in US dollars, and, for furniture, its approximate width and the wall it goes on.

Fit the advice to the purpose: hard-wearing, low-cost choices for renting out; neutral, wide-appeal staging for selling; personal taste for living here. Respect what must stay. Stay close to the room's existing look: its colours, materials and character. Change only what the visitor's answers call for or what the wall sizes require. For each change, record which of these it is.

Ask the AI for JSON only. Check that every field is present and that costs and widths are numbers. If the check fails, ask once more. If it fails again, show a friendly error with a retry button.

Then do these checks in code, using the AI only to suggest a replacement item:
- Find any item that is wider than the wall it goes on, when that wall's length is known. Convert units first. Ask the AI once for the closest similar item that fits, and run the replacement through the same checks. Remove the item only if no replacement fits. Do this before the budget check, and show the visitor a one-line note, such as "Smaller sofa chosen to fit Wall B".
- Add up the costs. While the total is over budget, remove the lowest-ranked item that has a cost.

Show the moves and the changes, with the total and the amount left in the budget. Label the costs "Estimates, not live prices". Do not create an image yet.
```

**Check:** try a budget of $100 and one of $2,000. Both totals must stay within budget. Set one wall to 3 feet and confirm that any wider furniture is replaced by an item that fits or removed, with a note saying so.

### Prompt 3: redesigned image

```text
After the final list is ready, create the redesigned image. Use the AI image editing model to edit the main photo, with this model: [best model from the test].

Build the edit instruction from the saved plan. Include every furniture move and only the items left in the final list, plus the style, the mood and what must stay. Always add: "This is the same room from the same camera position. Do not move, resize, add or remove any wall, window, door, ceiling or built-in fixture. Only furniture, decor, textiles, lighting and wall colour may change." Also add: 'Keep the same framing, perspective, daylight and image proportions as the original photo. Keep everything not listed here looking the same as in the original.'

Show the list as soon as it is ready, with a progress message where the image will appear. Then show the original and the redesign together. Save the image with the session as version 1. Add a "Try again" button that makes a new image from the same list and saves it as a new version. Under the image, show: "An impression of the design, not a drawing to scale."

If the image fails, keep the list on screen and offer a retry.
```

**Check:** the picture shows the main items in the list, and the walls, windows and doors have not moved. Anything you did not ask to change still looks the same.

At this point the app works from start to finish.

**Restyle-only mode** (use only if Prompt 0 showed that walls, windows or doors keep moving). Change the image instruction to change only wall colour, textiles, lighting and decor. Keep every piece of furniture, wall, window and door exactly where it is. Show the moves under the image as "Rearrangement ideas", and mark list items that are not in the picture as "Not shown in the picture".

### Prompt 6: before/after slider

```text
Replace the two separate images with one before/after slider: the original on the left, the redesign on the right, and a handle to drag between them. It must work by touch, by mouse and with the arrow keys. Show both images at the same size and crop, so that the walls line up. Dragging must not scroll the page on a phone. Label the two sides "Before" and "After". The slider follows whichever version is selected.
```

**Check:** drag it on a phone, and confirm that the walls line up on both sides.

### Prompt 7: usage caps and error messages

```text
Add limits, enforced in server code:
- Each visitor can create up to [5] images per day. "Try again" counts.
- The whole app can create up to [20] images per day, set from the credits used in the test.
- Each visitor can make up to [20] text requests per day, and the app up to [80].

Keep these numbers in one settings place so I can change them quickly. Count a request before calling the AI, and give it back if the AI call fails.

Show a clear, friendly message for each case: visitor limit reached, app limit reached, AI credits used up, too many requests at once, unsupported photo, and no connection. In every case, keep the visitor's answers, and keep existing designs viewable. Never show a raw error.
```

**Check:** temporarily set the visitor limit to 1 and confirm the message appears. Then set it back.

## Brand asset prompts: images and video

These prompts made RoomCove's brand images and video. They come from the brand asset briefs in `asset-briefs/briefs/`. Each brief keeps its own generation prompt, and the exact prompts, models and selected results are recorded in `asset-briefs/outputs/generation-record.md`.

**Rules that apply to every asset** (from `production-standards.md`):

- The brand mark, wordmark and tagline are never generated by an image or video model. They are the existing outlined artwork.
- Generated illustration content is composed with the brand type and marks in an editor. Keep the exact prompt, the model and the selected result.
- Each package has editable sources and a manifest with file hashes.

| Asset | Brief | Generated with | Status |
| --- | --- | --- | --- |
| Website hero illustration | [hero-image.md](../../asset-briefs/briefs/hero-image.md) | Image model | Created; ready for review |
| Results illustrations (empty state and saved plan) | [results-illustration.md](../../asset-briefs/briefs/results-illustration.md) | Image model | Created; ready for review |
| Social share card | [social-share-card.md](../../asset-briefs/briefs/social-share-card.md) | Composed, with an illustration for the thumbnail only | Created; ready for review |
| Brand reveal video (13 seconds, transparent) | [brand-animation.md](../../asset-briefs/briefs/brand-animation.md) | Timeline animation of existing artwork, not a video model | Created; v2 is the web version |
| Animation layers for the reveal | [animation-layers.md](../../asset-briefs/briefs/animation-layers.md) | Prepared from the existing artwork | Created |
| Motion enhancements (Hyperframes) | [hyperframes-effects.md](../../asset-briefs/briefs/hyperframes-effects.md) | Not rendered | Proposed only |

### Website hero illustration

```text
Create a warm, refined interior-design illustration for RoomCove, 1600 by 900. Leave the left 35 percent quiet and low-detail in warm sand for website copy. In the remaining area show the same coherent room transitioning diagonally from precise ink architectural sketch to softly shaded finished design. Keep a single window, floor lamp, rug, compact seating, and side table aligned across both treatments. Use cream and sand surfaces with terracotta and teal accents, natural warm light, and one restrained amber highlight in an arched niche. Clean geometry, soft gradients, subtle texture, inviting and uncluttered. No people, words, logos, buttons, watermarks, duplicated furniture, or changes to the room's architecture across the transition.
```

Acceptance: the room matches across the transition, the copy area stays clear, and the desktop and mobile crops keep the transformation.

### Results illustrations

```text
Create an uncluttered isometric room-corner UI illustration in RoomCove's warm terracotta, teal, cream, and slate palette. A modest arched niche, three minimal furniture suggestions, and a separate small plan card. Soft gradients, restrained texture, friendly clean geometry, generous margins, no people, words, prices, logo wordmark, or watermark. Produce [EMPTY STATE: faint outline furniture, blank plan card, no completion symbol / SAVED STATE: three solid furniture forms, neutral card lines and one completion tick]. Use the same framing and viewpoint for both states. Deliver actual transparent background; do not render a checkerboard.
```

Acceptance: the two states are related but clearly different, the empty state has no completion cue, and the images stay clear at 320 pixels wide.

### Social share card

No generation prompt. The card is composed from the existing horizontal logo with tagline, the line "Upload a photo. Set a budget. Get a plan." in Inter, and a small before-and-after thumbnail.

### Brand reveal video

The reveal runs for 13 seconds at 30 frames per second, on a transparent background, and holds the final logo for the last 2.5 seconds. It is assembled from the existing artwork on a timeline. It is not made by a video model, so the lettering stays exact.

| Time | Beat | Screen action |
| --- | --- | --- |
| 0:00 to 0:01.5 | Unfinished possibility | The room outlines and wordmark fade in, in muted ink, with no spark and no tagline |
| 0:01.5 to 0:03.0 | Spark awakens | Amber light resolves into the four-point spark at the cove |
| 0:03.0 to 0:04.2 | Release | One spin and two small shakes. The 27 tagline letters fly out |
| 0:04.2 to 0:06.0 | Ideas seeking order | The letters land in a scrambled line, with no letter lost or doubled |
| 0:06.0 to 0:07.0 | Organizing pulse | An amber and coral halo pulses, and the letters begin to line up |
| 0:07.0 to 0:10.5 | Everything finds its place | The letters settle into the final sentence, and the room colour is revealed |
| 0:10.5 to 0:13.0 | Complete identity | The exact final logo, fully readable, with no further motion |

Current web version: `outputs/animation/heart-loop-v2/`. It is a 13-second transparent WebM at 30 frames per second, with a 25 frames per second GIF derivative for review. The original master is kept beside it.

### Motion enhancements (not yet made)

The Hyperframes effects in the brief are proposals. They have not been rendered or compared with the current reveal, and they are not used in the submission.

## Status

- **Working on the computer:** the full flow, photo to result. The image step has been tested with real AI on three rooms.
- **Being checked:** the brief, options and voice entry with real AI.
- **Not done:** deployment to Vercel with cloud storage, the live link, and the published Show Room examples.

## Links for the submission

- Live product link: _to add after deployment_
- Loom video (up to 5 minutes): _to add after recording_
- This plan document: `hackathon/submission/plan-and-build-prompt.md`
