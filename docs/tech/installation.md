# Getting Started with RoomCove

RoomCove is a Next.js app in the [`web/`](../../web/README.md) folder. It runs on your own computer for now. It is planned for Vercel but is not online yet.

## Run the app

You need [Node.js](https://nodejs.org) 20.9 or newer; the tests need Node 22.18 or newer. From the project folder:

```bash
npm --prefix web install
npm --prefix web run dev
```

Then open http://localhost:3000. The room form is at http://localhost:3000/start.

Rooms you save are kept in `web/.data`, which is never committed. Delete a folder in `web/.data/rooms` to remove that room and its photo.

## Check a change

```bash
npm --prefix web run lint
npm --prefix web test
npm --prefix web run build
```

## Add the AI keys

The landing page and the room form work without keys. The AI steps and the image test need the 1min.AI key.

1. Copy `web/.env.example` to `web/.env.local`, if that file doesn't exist yet.
2. Fill in the keys you have:

   | Name | Where it comes from |
   | --- | --- |
   | `ONEMIN_API_KEY` | 1min.AI |
   | `BFL_API_KEY` | Black Forest Labs. FLUX direct is optional until the account has credits |

Never commit or share `web/.env.local`, and never give a key a name that starts with `NEXT_PUBLIC_`, because those are sent to the browser.

## Try it without spending credits

Create `web/.env.development.local` with this line, then restart the app:

```text
ROOMCOVE_SAMPLE_AI=on
```

Every step then shows made-up results, labelled "Sample result, no AI used". It works only in development. To use the real AI, delete the file and restart. From then on, each brief, set of options and redesign spends credits.

## Compare the image models

1. Put three room photos (JPG, PNG or WebP) in `web/test-photos`. Choose photos with nobody in them.
2. See what would be sent. This spends nothing:

   ```bash
   npm --prefix web run compare
   ```

3. Make the paid calls:

   ```bash
   npm --prefix web run compare -- --yes
   ```

The script prints the address of a page that shows the results side by side. [web/README.md](../../web/README.md#compare-the-image-models) explains how to set the edit for each photo.

---

## For automation / backend (optional, Phase 3)

n8n and voice are not used in Phase 0.

### Set up n8n (optional for email/SMS)
If you want to add email delivery of design links:

1. Create an n8n account
2. Create a workflow that listens for the app's webhook (triggered after design is ready)
3. Steps:
   - Save design metadata (original photo URL, budget, changes) to a database (Supabase, Firebase, or simple JSON file)
   - Generate unique design ID
   - Create shareable link: `https://roomcove.app/plan/{design_id}`
   - Send email to user with link
4. Webhook body format (define in the app):
   ```json
   {
     "user_email": "user@example.com",
     "photo_url": "...",
     "redesign_url": "...",
     "budget": 2000,
     "changes": [...],
     "design_id": "uuid-here"
   }
   ```

### Set up voice intake (optional, Smallest AI)
If you want users to call for design advice:

1. Create a Smallest AI account
2. Set up a voice agent that asks:
   - "What room are we redesigning today?"
   - "What's your budget?"
   - "What's the style you're going for?"
3. Agent transcribes answers and passes to n8n
4. n8n opens the app with pre-filled form data

---

## Troubleshooting

### "Port 3000 is in use"
- The app may already be running; open http://localhost:3000
- Or choose another port: `npm --prefix web run dev -- --port 3001`

### "We couldn't open this photo"
- Save it as a JPG and try again

### "The redesigned image doesn't preserve walls"
- Try a different photo (better lighting, clearer room boundaries)
- If it keeps happening on every model you compare, use restyle-only mode; see the [design brief](../features/design-brief.md#how-we-test-it)

---

## Success criteria (from test plan)

- [ ] Three real room photos tested (bedroom, kitchen, living room)
- [ ] Walls, windows, doors stay in original position in redesign
- [ ] All three options ≤ stated budget on all three photos
- [ ] Before/after slider works smoothly on mobile
- [ ] Phase 2: Shareable link is unique and viewable by anyone
- [ ] No errors in browser console
- [ ] App works on a phone

Once all criteria pass, your app is ready to publish! 🎉

---

## Next: Usage and features

See [docs/product/usage.md](../product/usage.md) for a walkthrough of the app from a user's perspective.
