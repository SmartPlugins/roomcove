# Lovable build prompt

Build a web app called "RoomCove".

**Brand assets:** follow `docs/product/brand.md`. The logo wordmark must use Eagle Lake Regular (400), and "Your room, reimagined. Live it!" must use Baumans Regular (400). Use the actual fonts for rendering and export; general UI copy can use Inter. Favicons use the matching room-cube mark without text. Use transparent logo assets.

**Look and feel:** clean, modern, lots of white space, a single accent colour, large readable type, mobile-first.

**Screens:**

1. **Upload:** the user uploads a photo of a room, enters a budget (in dollars), and optionally picks a style (Scandinavian, Modern, Boho, Minimal, Traditional). A "Makeover my room" button starts the process.
2. **Result:** a before/after slider showing the original photo and the redesigned image. Below it, a ranked list of 5 to 8 changes. Each change has a title, a one-line reason, a rough cost, and the total must stay within the budget. Show a running total.
3. **Shareable plan:** a private page for each design at a unique link, showing the image, the change list and the budget. Include a copy-link button.

**AI:** use Lovable's built-in AI for the image generation and editing (keep the room's walls, windows and doors in place). Use the AI to write the change list from the photo and the budget.

**Limits:** cap each visitor at a small number of makeovers per day so usage can't run up costs. Show a friendly message when the limit is reached.

**Stretch (only if everything else works):** an "AR preview" button that places one suggested piece of furniture in the room view.

**Voice and email (optional, later):** leave a placeholder for a "Call me for design advice" button; it will connect to the voice agent later.

Make sure the app works on a phone. Keep the code clean and the components small.
