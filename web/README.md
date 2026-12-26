# RoomCove web app

The RoomCove site, built with Next.js. It has the landing page, the room form at `/start`, and the steps that follow: brief, options, redesign and result.

```bash
npm install
npm run dev
```

Then open http://localhost:3000. Before sharing a change, run `npm run lint`, `npm test` and `npm run build`. You need Node 20.9 or newer, and 22.18 or newer for the tests.

| Where | What it holds |
| --- | --- |
| `app/page.tsx` | Landing page |
| `app/start/` | Room form |
| `app/show-room/` | Show Room, with example rooms from `lib/show-room.ts` |
| `app/room/[id]/` | A saved room and its brief, options and result pages |
| `app/api/rooms/` | Saving a room, and the three AI steps |
| `app/globals.css` | Shared styles; colours come from `brand/tokens.css` in the project folder |
| `components/HeroBackdrop.tsx` | Desktop/mobile hero illustrations, selected by screen width |
| `lib/room.ts` | The form's answers and the checks on them |
| `lib/settings.ts` | Daily limits and the image model |
| `lib/plan.ts` | Rules on money, wall sizes and what must stay |
| `lib/steps.ts` | The brief, options and redesign steps, and their messages |
| `lib/usage.ts` | Daily counts, and one step at a time for each room |
| `lib/storage.ts` | Where rooms are saved |
| `lib/ai/` | AI providers, the room brief and the image instruction |
| `app/fonts/` | Brand fonts and their licences, from `brand/fonts` |
| `public/brand/` | Staged horizontal logo and hero WebPs; source paths and hashes in `assets-manifest.json` |

## Brand assets

Run `npm run assets:sync` from `web/` after reviewing changes to the selected exports in `asset-briefs/outputs/`. The explicit mapping in `scripts/sync-brand-assets.mjs` stages the horizontal logo and desktop/mobile hero images in `public/brand/`, and the favicon, Apple icon and two app-icon sizes in `app/` for Next.js metadata discovery. It skips identical files and never deletes other assets. Run `npm run assets:check` to compare all staged files and their manifest with the source exports.

Keep the staged deployment files with the app: most production-workspace exports are ignored by Git, so an ordinary app build must not require them. Asset syncing is an explicit production step, not a prebuild hook. The original wordmark-only and spark-room studies remain available but are no longer referenced by the landing page.

## Saved rooms

Rooms are saved in `.data/rooms`, one folder each, on this computer only. The app stops with a clear message on Vercel until cloud storage is added behind the `RoomStore` interface in `lib/storage.ts`.

## Keys

Put keys in `.env.local`, using the names in `.env.example`. Git ignores that file. `lib/ai/keys.ts` reads them for the app, in server code only.

## Sample mode

Set `ROOMCOVE_SAMPLE_AI=on` in `.env.development.local` and restart to click through every page without AI or credits. Every page says "Sample result, no AI used". It refuses to run in production, and a failed real call never falls back to it.

Without that setting, the app uses the real AI and spends credits.

## Daily limits

`lib/settings.ts` holds the limits: 5 redesigns a day for each visitor and 20 for the whole app, with separate, higher limits for briefs and options. A step is counted before it runs and given back if it fails. Counts are kept in `.data/usage.json`, or `.data/usage-sample.json` in sample mode. Delete the file to reset them.

A visitor is recognised by a cookie, so clearing cookies starts a new count. The limit for the whole app still applies.

## Show Room

`/show-room` is a stack of cards that swaps between the examples listed in `lib/show-room.ts`, and each one has its own page, such as `/show-room/kitchen`. Only add an example that has a real AI result. To add one:

1. Check the result against the design brief.
2. Make both images: `npm run show-room-image -- test-photos/kitchen.jpg kitchen-before`, then the same with the result and `kitchen-after`. This saves web-sized copies without location data in `.data/show-room`.
3. Add an entry to `lib/show-room.ts` with the same id, `kitchen`. Include the model, what changed, what stayed and anything the AI got wrong. `instruction` must be the exact text that was sent. The example shows in development only.
4. To publish it, check that we may use the photo, move its images to `public/show-room` and set `published: true`.

Files in `public` can be downloaded by anyone, so `npm test` fails if images of an unpublished example are there.

## AI providers

`lib/ai/types.ts` defines three interfaces: `RoomReader`, `OptionWriter` and `ImageEditor`. The three 1min.AI image models have been tried on real photos. `RoomReader` and `OptionWriter` are tested only with made-up replies.

| Job | Provider and model |
| --- | --- |
| `RoomReader`, `OptionWriter` | 1min.AI with `gemini-3.8-flash` |
| `ImageEditor`, used by the app | 1min.AI with `gemini-nano-banana-3` |
| `ImageEditor`, also available | 1min.AI with `black-forest-labs/flux-2-pro` or `black-forest-labs/flux-kontext-pro` |
| `ImageEditor`, FLUX direct | Black Forest Labs with `flux-2-pro` or `flux-2-klein-9b` |

To change the app's image model, edit `IMAGE_MODEL` in `lib/settings.ts`. FLUX direct is optional until the account has credits.

## Compare the image models

Put room photos in a folder per test case inside `test-photos` (ignored by git), such as `test-photos/showcase-kitchen/`. Photos directly in `test-photos` still work. Then run:

```bash
npm run compare
npm run compare -- --yes
```

The first command shows the planned number of paid calls and sends nothing. The second makes them, one try each, and saves the images and a side-by-side page in `.data/compare`. It uses the three 1min.AI models: up to 9 calls and about 564,000 credits for three photos. These options change what it runs:

- `--only="nano banana,kontext"` uses only some models
- `--photos="sofa.jpg"` uses only some photos
- `--include-flux-direct` adds Black Forest Labs
- `--max-credits=565000` stops before the listed prices add up to more

Small photos are enlarged to about 1 megapixel first. While the app is running in development, the latest page is at `http://localhost:3000/dev/compare`. That address doesn't exist in a production build. Each run also saves one side-by-side JPG for each photo.

Each photo gets a rug, a lamp and two cushions unless you describe your own edit. To do that, add a JSON file with the photo's name, such as `sofa.json` for `sofa.jpg`:

```json
{
  "type": "living room",
  "fixed": ["window on the left wall", "white door on the right"],
  "mustStay": ["grey three-seat sofa"],
  "look": { "colours": ["white walls"], "materials": ["oak floor"], "light": "daylight from the left" },
  "mood": "warm",
  "style": "match my room",
  "changes": [
    { "title": "Flat-weave wool rug", "look": "warm sand (#D9C4A3)", "position": "under the front legs of the sofa" }
  ]
}
```
