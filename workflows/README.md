# n8n workflows

One subfolder per workflow. Each holds a `workflow.json` in n8n's export format.

```
workflows/
  push.mjs                 pushes every workflow.json to n8n
  .env.local               your n8n address and API key (git-ignored, never commit)
  image-generation/
    workflow.json          room photo + brief in, redesigned image out
  email-redesign/
    workflow.json          before/after images (+ brief) in, email out
```

## Pushing to n8n

1. In n8n, enable the public API and create an API key (Settings, n8n API).
2. Create `workflows/.env.local`:

   ```
   N8N_BASE_URL=https://your-n8n.example.com
   N8N_API_KEY=paste-the-key-here
   ```

3. Preview, then push:

   ```powershell
   node workflows/push.mjs --dry-run
   node workflows/push.mjs
   ```

The push matches each workflow to an existing one by name and updates it, or creates it when there is none. It never activates a workflow. Switch one on in n8n once you have checked it.

## Before the first real run

`image-generation/workflow.json` calls your image model through the `IMAGE_MODEL_URL` variable and the `IMAGE_MODEL_KEY` variable. Set both in n8n (Settings, Variables) or the Code node will fail. The reply mapping in the last node assumes the model returns base64 image data. Adjust it once the model is chosen.

The webhook checks `X-Webhook-Secret` against the `N8N_WEBHOOK_SECRET` variable in n8n, matching the app's `N8N_WEBHOOK_SECRET`. The request and reply shapes are in `docs/tech/n8n-image-automation.md`.

## Email workflow (`email-redesign`)

Before the email form works:

1. The **Send Email** node is a Gmail node. It uses the "Gmail account" credential already set up in n8n, so emails go out from that Gmail account.
2. Set `N8N_EMAIL_WEBHOOK_URL` in the app's `web/.env.local` to the production URL of this workflow's webhook (the path is `room-email`).
3. Switch the workflow on in n8n only after a test send to your own address.

The Send Email node attaches the two pictures as `image0` (before) and `image1` (after). The brief appears in the email only when the visitor ticks the box.
