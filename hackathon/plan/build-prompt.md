# RoomCove build prompt (for Claude Code)

I am building a small web app in 48 hours with Claude Code. I am not a designer. Keep the first version small and working.

## What the app does
RoomCove turns one photo of a room, a budget and a few answers into a costed redesign plan. The visitor uploads a room photo, sets a budget, and answers a few questions (room type, style, mood, what to change, what must stay). The app returns:
1. A short room brief the visitor can correct.
2. Three costed options: Quick refresh (about a third of the budget), Balanced (about two thirds) and Full budget.
3. A redesigned image of the option the visitor picks, shown with a before-and-after slider next to the original photo.

## Rules the code enforces
- Options stay within the budget. Costs are added in whole cents, and the lowest-ranked paid items are dropped until an option fits.
- Walls, windows and doors do not move in the redesigned image.
- Items the visitor said must stay are protected.
- A photo that is not an indoor room is rejected.
- Costs are labelled as estimates, and the image as an impression, not a drawing to scale.
- A failed AI step does not use up a try, and the visitor's work is kept.

## What the AI does (and what the code does)
- AI: reads the photo, writes the room brief, writes the three options, draws the redesigned image.
- Code: adds costs, enforces the budget, drops items that do not fit, rejects non-room photos.

## Screens, in order
1. Home: one short line about the app and a "Start" button.
2. Upload: room photo (JPG, PNG, WebP or HEIC) from the camera or a file, budget (required), and the optional answers.
3. Brief: the AI's room brief, editable before continuing.
4. Options: three cards with free furniture moves, ranked paid changes with estimated costs, the total, and what is left of the budget. The visitor picks one.
5. Result: the before-and-after slider (touch, mouse and keyboard), the moves, the changes and the total.
6. Show Room (small feature): a gallery of checked example results, each with the request and what the AI got wrong, labelled with the model used.

## Small features
- Before/after slider on the result screen.
- Show Room gallery.

## Data to save
- The room photo, the visitor's answers and budget, the brief, the three options, and the chosen image.
- Keep rooms on the server behind a simple storage interface, with a private random session link.

## Design
- Clean, mobile-first layout. Phone first, then larger screens.
- Brand colours: Ink #1F2A33 for text, Sand #F3EDE4 for background, Terracotta #C9735A and Teal #3A6F79 for accents, Amber #F2A65A used once per view, Slate #6B7780 for secondary text.
- Font: Inter for all body and UI text. Use the approved RoomCove logo files from the logo variations folder, not redrawn versions.
- Reference screenshots: I have attached a few screenshots of sites I like. Match their layout and spacing where it fits, and avoid copying their branding.

## Technical
- Next.js app in `web/`, deployed to Vercel.
- Each AI step runs through an n8n workflow that calls Google Gemini. The brief, options, image and voice-entry steps each have their own webhook.
- API keys are read only by server code. Never send them to the browser.
- Usage limits: 5 images per visitor per day and 20 for the whole app per day; 20 text steps per visitor and 80 for the whole app. Each limit shows a friendly message when reached.

## Before you start
Interview me first with up to 5 questions about my users and product, then ask me to confirm the plan before writing any code.
