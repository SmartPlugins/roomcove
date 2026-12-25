# Plan: RoomCove

## Problem

Redesigning a room is hard to picture and easy to overspend on. People want to see what a room could look like and know roughly what changes will cost before they commit.

## Users

Anyone redesigning a room. Landlords want budget-friendly picks, home sellers want staging ideas, enthusiasts and designers want to explore styles. The voice intake decides which advice to lead with.

## Core feature

1. User uploads a room photo.
2. User enters a budget and, optionally, a style.
3. The app offers three options with ranked changes and rough costs, all within the budget. The user picks one.
4. The app generates a redesigned image of the same room, showing that option.

## Small features

- **Before/after slider:** compare the original and the redesign on one screen.
- **Shareable plan link (Phase 2):** each design gets a private page with the image, the change list and the budget.

## Possible later feature

- **AR preview (Phase 3):** place a suggested piece of furniture in a live view (model-viewer).

## Voice and automation (Phase 3)

None of this is used in Phase 0.

- The user can call a voice design consultant (Smallest AI), which asks what the redesign is for and the budget, then hands the request to the app.
- n8n runs the generation for voice requests, saves the design, and sends an email with the plan link when it's ready. SMS is optional because it needs an extra account.
- The plan link opens the private page for that design.

## Build

- A Next.js app in [`web/`](../../web/README.md), planned for Vercel.
- Nano Banana 3 creates the redesigned image, because it did best in the [first image test](../tech/image-model-test.md). FLUX.2 pro and FLUX Kontext pro can be chosen instead. A separate vision model reads the photo and writes the brief; 1min.AI is proposed for testing and is not yet confirmed. Both sit behind interfaces so they can be swapped. The app reaches both through 1min.AI for now. FLUX direct is optional until the account has credits.
- Each visitor gets a credit cap so usage can't run up costs.
- Keep the app to a few screens: upload, brief and options, and before/after with the change list. The shareable plan page follows in Phase 2.

## Test plan

- Run three real room photos (for example a bedroom, a kitchen and a living room).
- Check that walls, windows and doors stay where they are in the redesigned image.
- Check that all three options stay within the stated budget.
