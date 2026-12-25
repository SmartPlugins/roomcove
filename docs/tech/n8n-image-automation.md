# n8n image automation

The redesign step can send its image job to an n8n workflow instead of calling the image model directly.

## Switching it on

Set these in `web/.env.local` (see `web/.env.example`):

- `N8N_IMAGE_WEBHOOK_URL`: the workflow's production webhook. Must be `https://`, or `http://localhost` for a local n8n.
- `N8N_WEBHOOK_SECRET`: optional. Sent as the `X-Webhook-Secret` header. Check it in the workflow before doing any work.

When `N8N_IMAGE_WEBHOOK_URL` is empty, the app uses the image model in `web/lib/settings.ts` as before. Briefs and options still come from 1min.AI.

## Request (app to n8n)

`POST` with `Content-Type: application/json`:

```json
{
  "photo": "<base64 JPEG of the original room photo>",
  "width": 1600,
  "height": 1200,
  "instruction": "<the edit instruction the app built from the chosen options>",
  "seed": 123456789,
  "brief": { "version": 1, "room": {}, "walls": [], "goals": {}, "...": "the room brief" }
}
```

- `photo` is always the original upload, never an earlier redesign.
- `brief` is `null` only when there is no brief. The workflow can use it to build its own prompt from the master briefing.

## Reply (n8n to app)

Either:

- JSON, `200`: `{ "image": "<base64 image>", "model": "optional name", "seed": 123, "costUsd": 0.04 }`. Only `image` is required. `model`, `seed` and `costUsd` are optional.
- Or a raw image body with an `image/*` content type.

Any other status is a failure. The app shows the visitor a general message, counts the attempt against the daily limit, and gives the try back if the step fails. The app waits up to 4 minutes, so the workflow should answer within that time.

## Not yet decided

- The brief and options steps still use 1min.AI. Moving the briefing into n8n would need its own contract.
- Sending the images by email is a later automation.
- The workflow lives in `workflows/image-generation/workflow.json` and is pushed with `workflows/push.mjs`. It is a template: set the image model URL and key in n8n before use. Not yet pushed to a live n8n.

## Checks

- `web/tests/n8n.test.ts` covers settings, the request body, both reply forms, refusals and that secrets stay out of error messages.
- Not yet run against a live n8n instance.
