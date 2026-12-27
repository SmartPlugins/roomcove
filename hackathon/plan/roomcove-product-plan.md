# RoomCove Plan

*A product plan for RoomCove, a web app that turns one photo of a room and a budget into three costed redesign options, with a finished image of the one you pick.*

Styling follows the template in the "RoomCove Plan" doc: Inter throughout, Ink body text, Teal headings (Heading 2), Terracotta labels (Heading 3). Sections are filled in as needed.

## Executive summary

RoomCove is a web app that turns a single photo of a room into a plan you can afford. Upload a photo, set a budget, and answer a few questions about the room and how you want it to feel. RoomCove returns a short brief of what it sees, three costed options that all fit inside your budget, and a photorealistic image of the option you pick, shown next to your original photo with a before-and-after slider.

The point is confidence before spending. Most people cannot picture what a room could become, and a wrong guess costs real money. RoomCove shows the room as it could be, what each change would cost, and what is left of the budget, so the decision rests on evidence rather than a guess.

**Who it serves:** landlords and property managers staging units, home sellers preparing for viewings, renters and homeowners planning a budget refresh, and designers who want quick concept options for clients.

**Why it matters:** without a clear picture, people either guess or pay for a staging visit before they know what the changes will cost.

**How it works:** the code sets the rules: options stay within budget, costs are added precisely, and walls, windows and doors stay in place. AI does the creative work: it reads the photo, writes the brief and options, and draws the image.

**Current scope:** the core photo-to-redesign flow, the before-and-after slider, and a Show Room gallery of checked results. Shareable plan links, voice entry, the assistant chat and AR are planned for later phases.

## Users and use cases

- **Landlords and property managers:** stage a furnished unit before listing it or showing it to tenants.
- **Home sellers and agents:** make a room look its best for viewings without paying for a staging visit up front.
- **Renters and homeowners:** refresh a bedroom, kitchen or living room on a budget, and see the result before buying anything.
- **Designers and home stagers:** show clients quick, costed concept options.
- **Anyone unsure** what a room could become: get a clear plan instead of guesswork.

## Problem

Redesigning a room is hard to picture and easy to overspend on. People cannot see the result before they commit, and they cannot tell what each change will cost.

## Core feature: photo to redesign

1. **Room photo:** one JPG, PNG, WebP or HEIC photo, taken with the camera or chosen from a file.
2. **Budget and answers:** budget (required), room type, style (default "Match my room"), mood, what to change, and what must stay. Optional wall sizes and ceiling height.
3. **Room brief:** the AI reads the photo and answers and returns a plain summary the visitor can correct. Budget, wall sizes and "must stay" items are copied from the form, never rewritten by the AI.
4. **Three options:** Quick refresh (about a third of the budget), Balanced (about two thirds) and Full budget. Each has free furniture moves and a ranked list of paid changes with estimated costs.
5. **Redesigned image:** only the option the visitor picked gets an image. Same view and daylight; walls, windows and doors stay where they are.
6. **Result:** a before-and-after slider (touch, mouse and keyboard), the moves, the changes with costs, the total, and what is left of the budget.

## Small features

- **Before/after slider:** compare the original and the redesign on one screen.
- **Show Room:** a gallery of real results, each with the request and what the AI got wrong. Only checked results are shown, labelled with the model that made them.

## Rules the code enforces

- Options stay within the stated budget.
- Costs are added in whole cents, and the lowest-ranked paid items are dropped until an option fits.
- Walls, windows and doors do not move in the redesigned image.
- Items the visitor said must stay are protected.
- A photo that is not an indoor room is rejected.
- Costs are labelled as estimates, and the image as an impression, not a drawing to scale.

## AI responsibilities

- **AI does:** reads the photo, writes the room brief, writes the three options, and draws the redesigned image.
- **Code checks:** adds costs, enforces the budget, drops items that do not fit their wall, and rejects non-room photos.
- **Failures:** a failed AI step does not use up a try, and the visitor's work is kept.

## Usage limits

- Images: 5 per visitor per day, and 20 for the whole app per day.
- Text steps: 20 per visitor, and 80 for the whole app.
- Each limit shows a friendly message when reached.

## Success measures

- Visitors complete the main flow start to end on a phone.
- Every option stays within the stated budget.
- The redesigned image keeps walls, windows and doors in place.

## Roadmap

- **Now (this build):** core flow, costed options, redesigned image, before/after slider, usage limits, Show Room.
- **Later phases:** shareable plan link, voice entry, assistant chat that changes the plan, sample rooms, and AR preview.

## Brand and visual guidelines

- **Colours:** Ink #1F2A33, Sand #F3EDE4, Terracotta #C9735A, Teal #3A6F79, Amber #F2A65A (one amber accent per view), Slate #6B7780.
- **Type:** Inter for body and UI copy. Eagle Lake is for the wordmark only, and Baumans for the tagline only.
- **Logo:** use the approved lockups from the logo variations folder, not redrawn versions.

## Architecture summary

- **Web app:** Next.js in `web/`, planned for Vercel.
- **AI steps:** each runs through an n8n workflow that calls Google Gemini. The brief, options, image and voice-entry steps each have their own webhook.
- **Keys:** API keys are read only by server code.
- **Storage:** rooms are saved on the server behind an interface, with a private random session link.

## Risks and open questions

- **Image quality:** the redesigned image may change details the visitor did not ask for. The image is labelled as an impression.
- **Cost estimates:** costs are rough and must be labelled as estimates.
- **Privacy:** room photos may show people or private details. Shared links should not be posted publicly. Location data is removed from photos.
- **Cost of AI calls:** usage caps protect the budget.
