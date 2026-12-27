# RoomCove: Loom walkthrough script

The judges allow a Loom of up to 5 minutes. The demo must work on a phone. Target 4 minutes, with the phone on screen for most of the demo.

## How the video meets the judging criteria

| Criterion | What the judges look for | Where it is in the video |
|---|---|---|
| A real, clear problem | Who has it, and why it matters | 0:00 to 0:25 |
| It works, and it's live | The main flow runs from start to end | Live demo, 0:40 to 2:55, and the close |
| Smart use of AI | AI does real work for the user | 2:55 to 3:25, with the demo showing it |
| Design and demo video | Clean, works on a phone, tells the story | Phone on screen throughout; problem, then demo, then result |

## Recording setup

Use the **Loom desktop app** (Windows) rather than the browser extension. It can record the screen and a camera bubble at the same time, and it handles a phone screen mirrored onto the computer better. Settings to check before you press record:

- Record **Screen + Camera**, with the camera bubble in a corner so you stay visible while you talk. A camera is optional; the script works with voice only.
- Choose **Full screen** or the window that shows the phone mirror. Keep only the demo on screen: close other tabs, hide API keys and private folders.
- Use 1080p, and a quiet room. Speak to the camera at the start and end of the video.
- Mirror the phone to the computer so the viewer sees the phone clearly. If you can't mirror it, record a clean screen recording of the phone browser and show it in the Loom.
- Keep a backup recording of the full flow in case a live AI call is slow.

## Before recording

- Confirm the app is set up with `N8N_BRIEF_WEBHOOK_URL`, `N8N_ASK_WEBHOOK_URL` and `N8N_REDESIGN_WEBHOOK_URL`, and that the n8n workflows are switched on.
- Run one test room through the full flow the day before, so you know how long each AI step takes.
- Pick one room photo with a clear wall, window and sofa.
- Check the Show Room example and the backup recording are ready.

## Timing at a glance

| Time | Part | On screen |
|---|---|---|
| 0:00 to 0:25 | Problem: who has it and why it matters | Title slide, you on camera |
| 0:25 to 0:40 | The promise | Slide 3 |
| 0:40 to 2:55 | Live demo on the phone | Upload, voice entry, brief, options, result |
| 2:55 to 3:25 | How the AI works, and what code checks | Slides 4, 5 and 6 |
| 3:25 to 3:55 | Status, then what comes next | Slide 11 |
| 3:55 to 4:05 | Close | Slide 12 |

## Script

### 0:00 to 0:25: the problem

> "Landlords, home sellers and designers all have to decide what to change in a room before they spend anything. Today they guess, or they pay for a staging visit before they know the cost. Picturing a room's future is hard, and a wrong guess costs money."

Show: title slide, you on camera.

### 0:25 to 0:40: the promise

> "The core feature turns one photo of a room and a budget into three costed options and a redesigned image of the one you pick. Two small features support it: a before-and-after slider, and the Show Room gallery of checked examples. You see the picture before you spend anything."

Show: slide 3.

### 0:40 to 2:55: the live demo, on the phone

1. **Upload (15 seconds).** "Upload a photo from the phone. It shrinks and removes location data before it is saved."
2. **Voice entry (15 seconds).** Press to speak once: "I want something warmer and more storage." Show the form fields filled in.
3. **Brief (20 seconds).** "Here is the brief. It's a summary the AI wrote from the photo. If it's wrong, I can change it." Correct one line.
4. **Options (30 seconds).** Show the three options. Untick one item and show the total and budget left update.
5. **Result (35 seconds).** Open the before-and-after slider. Drag it across the room. Show the change list and total.

> If an AI call is slow, say so, and cut to the backup recording. Do not wait on screen.

> Optional, only if you have tested it live the day before: upload a photo that is not an indoor room, such as a tree, and show the friendly message that asks for a room photo. Skip this if it has not been tested.

### 2:55 to 3:25: how the AI works, and what code checks

> "Three AI steps run through n8n, our workflow layer: the room brief, the three options, and the image. The AI does the real work. It reads the photo, writes the plan, and draws the room. It is also asked to leave out unrealistic ideas, like a pool in a living room."

> "Code checks what the AI writes. It adds up the costs, drops items that don't fit the wall or the budget, keeps the must-stay items, and rejects a photo that isn't an indoor room. The AI never sets the budget."

Show: slides 4, 5 and 6.

### 3:25 to 3:55: status, then what comes next

> "Status, honestly: the full flow runs on the computer. The image step has been tested on three real rooms. The brief, options and voice entry are being checked with real AI now."

Show: slide 11.

> "What I would add next: a published Show Room example, then a shareable plan link so a visitor can send their plan to someone else. After that, an assistant chat that changes the plan, and sample rooms for people who don't have a photo yet."

### 3:55 to 4:05: close

> "RoomCove: your room, reimagined. Live it!"

Show: slide 12. Say "here is the live link" only if the app is deployed and the link works. If it is not deployed yet, say it runs on the computer and show it there.

## Checks before you submit

- [ ] Under 5 minutes, with the phone visible for most of the demo.
- [ ] Each judging criterion has a clear moment in the video (see the table at the top).
- [ ] The live link is open and works in a private window, and it is said as live only if it is deployed.
- [ ] Captions or a spoken line for any step that takes more than a few seconds.
- [ ] No API keys, email addresses or other private data visible on screen. Check the browser address bar and the n8n tabs are closed.
- [ ] The optional room-check demo is used only if it was tested live.
- [ ] The Loom link is added to `slides.md` (slide 12) and to `hackathon/notes/hackathon-plan.md`.
