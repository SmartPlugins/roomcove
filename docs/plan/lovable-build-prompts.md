> Kept for reference. RoomCove is now built as a Next.js app in `web\`.

# Lovable build prompts

For Phase 0, use [these prompts](lovable-prompts-phase-0.md). The prompts below are kept for later phases.

These prompts build the features in the [feature plan](../features/feature-plan.md), one step at a time. Paste one prompt, do the check under it, and move on only when the check passes. If something is wrong, ask Lovable to fix that one thing before pasting the next prompt.

Replace anything in [square brackets] before you paste.

| Prompt | Builds |
| --- | --- |
| 0 | Image editing test |
| 1 | Room form |
| 2 | Rearrangement and costed list |
| 3 | Redesigned image |
| 4 | Assistant |
| 5 | Changes through chat |
| 6 | Before/after slider |
| 7 | Usage caps and error messages |
| 8 | Shareable plan link |
| 9 | Sample room |
| 10 | Continue on your phone |

Prompt 10 comes last because the portal already works in a phone's browser without it.

## Prompt 0: image editing test

Use a separate Lovable project for this test.

```text
Build a single test page. I upload one room photo and type an instruction. Use Lovable's built-in AI to edit the uploaded photo with that instruction, and show the original and the edited image side by side. Always add this to the instruction: "This is the same room from the same camera position. Do not move, resize, add or remove any wall, window, door, ceiling or built-in fixture. Only furniture, decor, textiles, lighting and wall colour may change." Let me choose between the available image editing models. No sign-in and no other features.
```

**Check:** run three real room photos, with an instruction that moves the largest piece of furniture to another wall. Compare the walls, windows and doors in each pair. Write down the best model and the credits used per image. If the structure keeps changing with every model, repeat the test asking only for new wall colour, textiles, lighting and decor. If that works, use restyle-only mode in Prompt 3.

## Prompt 1: room form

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

## Prompt 2: rearrangement and costed list

```text
Add a "Makeover my room" button to the form. In server code, send the photos and the form answers to Lovable's built-in AI and ask for a redesign plan.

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

## Prompt 3: redesigned image

```text
After the final list is ready, create the redesigned image. Use Lovable's built-in AI to edit the main photo, with this model: [best model from the test].

Build the edit instruction from the saved plan. Include every furniture move and only the items left in the final list, plus the style, the mood and what must stay. Always add: "This is the same room from the same camera position. Do not move, resize, add or remove any wall, window, door, ceiling or built-in fixture. Only furniture, decor, textiles, lighting and wall colour may change." Also add: 'Keep the same framing, perspective, daylight and image proportions as the original photo. Keep everything not listed here looking the same as in the original.'

Show the list as soon as it is ready, with a progress message where the image will appear. Then show the original and the redesign together. Save the image with the session as version 1. Add a "Try again" button that makes a new image from the same list and saves it as a new version. Under the image, show: "An impression of the design, not a drawing to scale."

If the image fails, keep the list on screen and offer a retry.
```

**Check:** the picture shows the main items in the list, and the walls, windows and doors have not moved. Anything you did not ask to change still looks the same.

At this point the app works from start to finish.

### If you need restyle-only mode

Use this extra prompt only if the Prompt 0 test showed that walls, windows or doors keep moving.

```text
Switch the redesigned image to restyle-only mode. Change only wall colour, textiles, lighting and decor. Keep every piece of furniture, wall, window and door exactly where it is. Do not include the furniture moves or new furniture in the image instruction. Show the moves under the image as 'Rearrangement ideas', and mark list items that are not shown in the image as 'Not shown in the picture'.
```

## Prompt 4: assistant

```text
Add an assistant that guides visitors through the form in a chat. Keep the form, and link to it as "Fill in a form instead". The chat and the form must save to the same session fields, so the visitor can switch between them.

The assistant asks one short question at a time, in this order: room type, photos, wall sizes, purpose, style, mood, what must stay, budget. Skip anything already answered. Offer buttons for questions with set choices, and always allow a typed answer. Let the visitor upload photos and enter wall sizes inside the chat. Every question except the main photo and the budget can be skipped.

Once a photo is uploaded, the assistant uses the built-in AI to look at it. After the purpose, style and mood answers, it offers one specific suggestion based on the photo and the answers so far, in no more than two sentences. The visitor can accept or ignore it. Save accepted suggestions and include them in the redesign plan.

When the main photo and the budget are in, show the "Makeover my room" button in the chat at all times.

The assistant only discusses this room and its redesign. It must not claim to measure a room from photos. It must not promise prices, or give structural, electrical or plumbing advice. For those it suggests a qualified professional.
```

**Check:** complete a room using only the chat, on a phone. Then open the form and confirm that the answers match.

## Prompt 5: changes through chat

```text
After a makeover, let the visitor ask for changes in the same chat, for example "make it warmer and keep my sofa".

For each request, update the saved plan with the AI, then run the same checks as before: required fields, wall widths and budget. Then create a new image from the original main photo and the updated plan. Always start from the original photo, not the last redesign, so that quality does not drop with each change. Change only what the visitor asked for, and keep the rest of the current version's plan the same.

Save each result as a new version with its own list and image. Show small thumbnails so the visitor can go back to an earlier version. Allow one change at a time, and disable sending while an image is being made. If a request would go over budget, say what was left out.

If a message is a question and not a change, answer it without making a new image.
```

**Check:** ask for "make it warmer and keep my sofa". Confirm that version 2 appears, the sofa stays, and version 1 can still be opened.

## Prompt 6: before/after slider

```text
Replace the two separate images with one before/after slider: the original on the left, the redesign on the right, and a handle to drag between them. It must work by touch, by mouse and with the arrow keys. Show both images at the same size and crop, so that the walls line up. Dragging must not scroll the page on a phone. Label the two sides "Before" and "After". The slider follows whichever version is selected.
```

**Check:** drag it on a phone, and confirm that the walls line up on both sides.

## Prompt 7: usage caps and error messages

```text
Add limits, enforced in server code:
- Each visitor can create up to [5] images per day. "Try again" and changes through chat count.
- Each visitor can send up to [40] assistant messages per day.
- The whole app can create up to [set from the credits used in the test] images per day.

Keep these numbers in one settings place so I can change them quickly. Count a request before calling the AI, and give it back if the AI call fails.

Show a clear, friendly message for each case: visitor limit reached, app limit reached, AI credits used up (error 402), too many requests at once (error 429), unsupported photo, and no connection. In every case, keep the visitor's answers, and keep existing designs viewable. Never show a raw error.
```

**Check:** temporarily set the visitor limit to 1 and confirm the message appears. Then set it back.

## Prompt 8: shareable plan link

```text
Add a "Share this plan" button. It creates a view-only page for the selected version, showing the before/after slider, the moves, the costed list with its total, the wall sizes and the budget. Include a "Copy link" button and a "Design your own room" button.

The page address uses a new long random ID, different from the session ID, so that someone with the plan link cannot edit the session. The page works without signing in. Ask search engines not to index these pages.
```

**Check:** open the link on another phone in a private window. It must load, and it must offer no way to edit.

## Prompt 9: sample room

```text
On the first screen, add a second button: "See a sample room". It opens a finished plan that I choose by pasting its plan link in the settings place. It uses saved images and text only, and makes no AI calls, so it still works when a limit is reached. Offer the sample in the limit messages too.
```

**Check:** make your best room from the test photos, set it as the sample, and open it signed out.

## Prompt 10: continue on your phone

```text
On computer screens, add a "Continue on your phone" button in the photo step. It shows a QR code that opens this same session on the phone.

On the phone, guide the visitor through the walls one at a time: "Stand back and photograph Wall A", using the phone's camera, with buttons to retake or skip. Keep the limit of four photos. When they finish, let them carry on with the assistant on the phone or go back to the computer.

The computer screen shows new photos within a few seconds, without a reload. Next to the QR code, show: "Only share this code with people you want to edit this room."
```

**Check:** scan the code with a real phone, take two photos, and watch them appear on the computer.

## Before you publish

- Run one full makeover on a phone, from the first question to the shared link.
- Open the live link in a private window to confirm that it needs no sign-in.
- Confirm that the usage caps are back at their real values.
- Check the remaining Lovable credits, and leave enough for visitors.
