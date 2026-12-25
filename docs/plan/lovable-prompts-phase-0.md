> Kept for reference. RoomCove is now built as a Next.js app in `web\`.

# Lovable prompts for Phase 0

These prompts build [Phase 0](../features/phase-0.md), one step at a time. Paste one prompt, do the check under it, and move on only when the check passes. If something is wrong, ask Lovable to fix that one thing before pasting the next prompt.

Replace anything in [square brackets] before you paste. Prompts 1 to 6 go into the same Lovable project, in order.

| Prompt | Builds |
| --- | --- |
| 0 | Image editing test |
| 1 | Room photo, ideas and budget |
| 2 | Room brief |
| 3 | Improvement options |
| 4 | Redesigned image |
| 5 | Result page |
| 6 | Limits and errors |

## Prompt 0: image editing test

Use a separate Lovable project for this test.

```text
Build a single test page. I upload one room photo and type an instruction. Use Lovable's built-in AI to edit the uploaded photo with that instruction, and show the original and the edited image side by side. Always add this to the instruction: "This is the same room from the same camera position. Do not move, resize, add or remove any wall, window, door, ceiling or built-in fixture. Only furniture, decor, textiles, lighting and wall colour may change." Let me choose between the available image editing models. No sign-in and no other features.
```

**Check:** run three real room photos, with an instruction that moves the largest piece of furniture to another wall. Compare the walls, windows and doors in each pair. Write down the best model and the credits used per image. If the structure keeps changing with every model, repeat the test asking only for new wall colour, textiles, lighting and decor. If that works, use restyle-only mode in Prompt 4.

## Prompt 1: room photo, ideas and budget

```text
Build a web app called "RoomCove". It helps someone redesign a room to suit their taste and budget. In this step, build only the form and save what is entered. Do not add AI yet.

Look: clean and modern, lots of white space, one accent colour, large readable type. Design for phones first, then computers.

Brand: the logo wordmark uses Eagle Lake Regular (400). The line "Your room, reimagined. Live it!" uses Baumans Regular (400). Use the real fonts, and Inter for all other text. The favicon is the room-cube mark without text. Use the transparent logo files I attach. Main brand colours: Ink #1F2A33, Sand #F3EDE4, Terracotta #C9735A, Coral #E0825F, Teal #3A6F79, Amber #F2A65A.

The form collects:
- One room photo, taken with the camera or chosen from a file. Accept JPG, PNG, WebP and HEIC, and convert HEIC to JPG. Before uploading, shrink the photo to at most 1600 pixels on the long side and remove its location data.
- Budget in US dollars.
- Room type: living room, bedroom, kitchen, dining room, home office, other.
- Style: "Match my room" (the default), Scandinavian, Modern, Boho, Minimal, Traditional, or "surprise me".
- Mood: warm, cool, bright, cosy, calm.
- Ideas, in a large text box labelled "What would you like to change?".
- What must stay, as a list the visitor can add items to.
- The length of each wall and the ceiling height. Start with four walls, named Wall A to Wall D, and let the visitor add, remove or rename walls. Offer feet or metres. Keep this section folded away and marked optional.

Only the photo and the budget are required. The budget must be more than zero.

Save each room as a session in the app's database, with its photo in private file storage. Give each session a long random ID, and use it in the page address so that reloading keeps the visitor's work. There is no sign-in. All reads and writes must go through server code that checks the session ID, so nobody can list other people's sessions or photos.

Under the photo upload, show: "Anyone with your link can see this room. Avoid photos that show people or private details."
```

**Check:** on a phone, take a photo, fill in the form and reload the page. Everything is still there. Then confirm that the photo cannot be opened without the session ID.

## Prompt 2: room brief

```text
Add a "Continue" button to the RoomCove room form. When it is pressed, server code sends the room photo and the saved form answers to Lovable's built-in AI and asks for one JSON object called the room brief. From now on, every later step reads the saved brief, not the form.

The brief must have exactly this shape. The values are only an example:

{
  "version": 1,
  "room": {
    "type": "living room",
    "fixed": ["window on the left wall", "door on the right"],
    "items": [{ "id": "sofa-1", "name": "grey three-seat sofa", "must_stay": true }],
    "look": { "colours": ["white", "grey"], "materials": ["oak floor"], "light": "daylight from the left" }
  },
  "walls": [{ "name": "Wall A", "length_in": 144 }],
  "ceiling_in": 96,
  "goals": { "style": "match my room", "mood": "warm", "ideas": "cosier, more storage", "avoid": [] },
  "budget_usd": 500,
  "assumptions": ["The floor is oak"]
}

What each part means:
- room.fixed: the walls, windows, doors and built-in fixtures the AI can see, and where they are.
- room.items: the furniture and main objects in the photo. Each has a short unique id. must_stay is true when the visitor said it must stay.
- room.look: the room's existing colours, materials and light.
- walls and ceiling_in: sizes in inches. Use an empty list and null when the visitor gave none.
- goals: the visitor's style, mood and ideas, and anything they asked to avoid.
- assumptions: everything the AI guessed and the visitor did not say, in plain words.

Code, not the AI, fills in the budget, the wall sizes and the ceiling height from the form, converting feet or metres to inches. Code also copies what must stay from the form. The AI only matches each of those entries to an item in the photo. If an entry matches nothing in the photo, add it to room.items with must_stay true, and add a line to assumptions saying it was not visible. The AI must never estimate wall sizes from the photo.

Check in code that every field is present and has the right type. If the check fails, ask the AI once more. If it fails again, show a friendly error with a retry button and keep the visitor's answers.

Save the brief with the session. Then show it as a short plain summary, such as "Living room, grey sofa stays, warmer look, $500", with the assumptions listed under it. Never show the JSON to the visitor. Let the visitor correct the summary by editing the room type, items, what must stay, style, mood, ideas, budget and assumptions. Save each correction to the brief and to the form answers. Add a "Looks right" button to go on. Do not suggest improvements or create an image yet.
```

**Check:** try three different rooms. Each gives a sensible summary with no missing fields. Correct one thing, reload, and confirm that the correction is still there. The budget and what must stay match the form exactly.

## Prompt 3: improvement options

```text
After the visitor confirms their room brief in RoomCove, create three improvement options. In server code, send the saved room brief and the room photo to Lovable's built-in AI. The brief is a JSON object that holds the room's items, existing look, wall sizes in inches, the visitor's goals, what must stay and the budget.

The three options are:
- "quick": Quick refresh, with a limit of one third of the budget.
- "balanced": Balanced, with a limit of two thirds of the budget.
- "full": Full budget, with a limit of the whole budget.

Each option has:
1. Moves: up to four moves of furniture already in the room. Each has what to move, where to, and a one-line reason. Moves cost nothing.
2. Items: up to eight things to buy or do, ranked by how much difference they make for the money. Each has a title, a one-line reason, an estimated cost in US dollars, and, for furniture, its approximate width in inches and the wall it goes on.

Respect what must stay: never replace or remove those items. Stay close to the room's existing look: its colours, materials and character. Change only what the visitor's goals call for or what the wall sizes require. For each item, record which of these it is in "why": "asked" or "wall_size".

Ask the AI for JSON only, as a list of three options that each have exactly this shape. The values are only an example:

{
  "id": "balanced",
  "summary": "Warmer light and better storage",
  "moves": [{ "item_id": "sofa-1", "to": "Wall A", "reason": "Opens up the window" }],
  "items": [{
    "rank": 1, "title": "Warm floor lamp", "reason": "Softens the evening light",
    "cost_usd": 60, "width_in": 12, "wall": "Wall A", "why": "asked", "product": null
  }],
  "total_usd": 60
}

Use null for width_in and wall when they do not apply. Always leave product as null. It is reserved for real shop items later.

Check in code that every field is present, that costs and widths are numbers, and that every item_id exists in the brief. If the check fails, ask once more. If it fails again, show a friendly error with a retry button.

Then do these checks in code, using the AI only to suggest a replacement item:
- Find any item that is wider than the wall it goes on, when that wall's length is known. Ask the AI once for the closest similar item that fits, and run the replacement through the same checks. Remove the item only if no replacement fits. Show the visitor a one-line note, such as "Smaller sofa chosen to fit Wall B".
- Add up the costs of each option. While an option is over its own limit, remove its lowest-ranked item that has a cost. Work out total_usd in code, not with the AI.

Save the options with the session. Show them as three cards, one above the other on a phone. Each card has the name, the summary, the moves, the items with costs, the total and the amount left in the whole budget. Label the costs "Estimates, not live prices". Each card has a "Choose this one" button.

When the visitor chooses an option, show its items with a tick box beside each one, all ticked to start with. The visitor can untick any item, and the total and the amount left update straight away, worked out in code. Save the choice and the ticks with the session, apart from the option itself, so that the visitor can tick an item again later. Add a "Create my redesign" button under the list. Do not create an image yet: for now, the button only saves the choice.
```

**Check:** try a budget of $100 and one of $2,000. All three options stay within budget each time, and nothing that must stay is replaced. Set one wall to 3 feet and confirm that any wider furniture is replaced by an item that fits or removed, with a note saying so. Then choose an option, untick an item, and confirm that the total goes down and the change survives a reload.

## Prompt 4: redesigned image

```text
In RoomCove, when the visitor has chosen one of the three improvement options and presses "Create my redesign", create the redesigned image for that option only, without the items they unticked. Use Lovable's built-in AI to edit the visitor's original room photo, with this model: [best model from the test].

Build the edit instruction in server code from the saved room brief and the chosen option. Include every furniture move and only the ticked items in that option, plus the style, the mood and what must stay. Always add: "This is the same room from the same camera position. Do not move, resize, add or remove any wall, window, door, ceiling or built-in fixture. Only furniture, decor, textiles, lighting and wall colour may change." Also add: 'Keep the same framing, perspective, daylight and image proportions as the original photo. Keep everything not listed here looking the same as in the original.'

Show the option's list straight away, with a progress message where the image will appear. Then show the original and the redesign together. Save the image with the session, the option it belongs to and the items that were ticked. If there is already an image for the same option with the same ticks, show the saved one and do not make a new one. Add a "Try again" button that makes a new image from the same option and ticks, always starting from the original photo.

Under the image, show: "An impression of the design, not a drawing to scale."

If the image fails, keep the list on screen and offer a retry.
```

**Check:** compare the original and the redesign side by side for three real rooms. The walls, windows and doors have not moved, the picture shows the main ticked items, unticked items do not appear, and anything not in the option looks the same.

### If you need restyle-only mode

Use this extra prompt only if the Prompt 0 test showed that walls, windows or doors keep moving.

```text
Switch the redesigned image to restyle-only mode. Change only wall colour, textiles, lighting and decor. Keep every piece of furniture, wall, window and door exactly where it is. Do not include the furniture moves or new furniture in the image instruction. Show the moves under the image as 'Rearrangement ideas', and mark list items that are not shown in the image as 'Not shown in the picture'.
```

## Prompt 5: result page

```text
Turn the RoomCove page that shows the original photo and the redesigned image into a result page.

Replace the two separate images with one before/after slider: the original on the left, the redesign on the right, and a handle to drag between them. It must work by touch, by mouse and with the arrow keys. Show both images at the same size and crop, so that the walls line up. Dragging must not scroll the page on a phone. Label the two sides "Before" and "After".

Under the slider, show the chosen option: its name and summary, the furniture moves with their reasons, the ranked items that were ticked, with their reasons and costs, any notes about items changed to fit a wall, the total, and the amount left in the budget. Label the costs "Estimates, not live prices". Keep this line under the image: "An impression of the design, not a drawing to scale."

Add two buttons: "Pick another option", which goes back to the three saved options without making new ones, and "Try again", which makes a new image for the same option and ticks. The slider and the list always show the same option.
```

**Check:** drag the slider on a phone, then with a mouse, then with the arrow keys. The walls line up on both sides. Pick another option and confirm that the list and the image both change.

## Prompt 6: limits and errors

```text
Add limits to RoomCove, enforced in server code:
- Each visitor can create up to [5] redesigned images per day. "Try again" counts. Opening a saved image does not.
- The whole app can create up to [set from the credits used in the test] images per day.

Keep these numbers in one settings place so I can change them quickly. Count a request before calling the AI, and give it back if the AI call fails.

Show a clear, friendly message for each case: visitor limit reached, app limit reached, AI credits used up (error 402), too many requests at once (error 429), unsupported photo, and no connection. In every case, keep the visitor's photo, answers, brief and options, and keep existing designs viewable. Never show a raw error.
```

**Check:** trigger each message. For example, set the visitor limit to 1 for a moment, then set it back. Make an AI call fail and confirm that it does not use up a try.
