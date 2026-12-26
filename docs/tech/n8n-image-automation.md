# n8n image automation

The redesign step can send its image job to an n8n workflow instead of calling the image model directly.

## Switching it on

Set these in `web/.env.local` (see `web/.env.example`):

- `N8N_REDESIGN_WEBHOOK_URL`: the workflow's production webhook. Must be `https://`, or `http://localhost` for a local n8n.
- `N8N_WEBHOOK_SECRET`: optional. Sent as the `X-Webhook-Secret` header. Check it in the workflow before doing any work.

The app needs all three AI webhooks set, or redesigns stay off:

- `N8N_BRIEF_WEBHOOK_URL`: the room brief (brief-generation workflow).
- `N8N_ASK_WEBHOOK_URL`: the three options and the voice text (ask-model workflow, `POST /room-ask`).
- `N8N_REDESIGN_WEBHOOK_URL`: the redesign image (image-generation workflow).

The ask workflow sends prompts to Google's Gemini with the same Google key the other workflows use. The app builds and checks every prompt and reply. 1min.AI is not used yet. A fallback to 1min.AI inside the ask workflow is planned but not built.

### Ask request and reply (`room-ask`)

`POST` with `Content-Type: application/json`: `{ "prompt": "<text>", "photo": "<base64 JPEG or null>" }`.
Reply: `200` with `{ "text": "<the model's text>" }`. Any other status is a failure, and the app shows its general message.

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

- The 1min.AI fallback for the ask workflow needs its own steps: the photo must be uploaded to 1min.AI first, and long requests are polled.
- Email delivery has its own webhook, described below. Its workflow is not built or pushed yet.

## Email the redesign

The result page can email the visitor their images. The app checks the name and address, then calls the webhook in `N8N_EMAIL_WEBHOOK_URL` (same https rule and `X-Webhook-Secret` as above). The feature stays hidden when the setting is empty, and sample results can't be emailed.

`POST` with `Content-Type: application/json`:

```json
{
  "to": { "name": "Sam", "email": "sam@example.test" },
  "subject": "Your RoomCove room design",
  "images": [
    { "name": "before.jpg", "type": "image/jpeg", "base64": "<original room photo>" },
    { "name": "after.jpg", "type": "image/png", "base64": "<redesigned image>" }
  ],
  "option": { "name": "Quick refresh", "summary": "<option summary>", "changes": [{ "title": "<change>", "reason": "<why>", "price": "$62" }], "total": "$240" },
  "brief": null
}
```

- `brief` is the full room brief only when the visitor ticks "Include the brief", otherwise `null`.
- The workflow answers `200` when the email is sent. Any other status shows the visitor a general message.
- Tests: `web/tests/email.test.ts`.
- The workflow lives in `workflows/image-generation/workflow.json` and is pushed with `workflows/push.mjs`. It is a template: set the image model URL and key in n8n before use. Not yet pushed to a live n8n.

## Checks

- `web/tests/n8n.test.ts` covers settings, the request body, both reply forms, refusals and that secrets stay out of error messages.
- Not yet run against a live n8n instance.
