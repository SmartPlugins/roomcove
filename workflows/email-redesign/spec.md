# roomcove-email-redesign

Workflow id `24WkNWlxGeDogJBw`. Definition: [workflow.json](workflow.json). Shared conventions: [../SHARED-SPEC.md](../SHARED-SPEC.md).

## 1. Purpose

Emails a visitor their redesign: both pictures, the chosen option with its changes and total, and optionally the brief. The app builds the payload. This workflow only formats and sends it.

## 2. Trigger and address

- `POST /webhook/room-email`
- App variable: `N8N_EMAIL_WEBHOOK_URL`. When this variable is not set, the email form does not appear on the result page.
- Header: `X-Webhook-Secret` (credential `RoomCove:X-Webhook-Secret`).

## 3. Request

Built by `emailPayload` in `web/lib/email.ts`:

```json
{
  "to": { "name": "string, up to 80 characters", "email": "string" },
  "subject": "Your RoomCove room design",
  "images": [
    { "name": "before.jpg", "type": "image/jpeg", "base64": "..." },
    { "name": "after.jpg", "type": "image/jpeg", "base64": "..." }
  ],
  "option": {
    "name": "Quick refresh | Balanced | Full budget",
    "summary": "string",
    "changes": [ { "title": "string", "reason": "string", "price": "$0.00 or Free" } ],
    "total": "$0.00"
  },
  "brief": null
}
```

- `brief` is the full brief only when the visitor ticked "Include the brief". Otherwise `null`.
- `option` is `null` only when no redesign has been chosen yet. The form is not shown then.
- `type` is worked out from the first bytes of each picture (JPEG or PNG).

## 4. Response

Success: the app reads `{ ok: true }`. Any other reply shows the form error, or "We couldn't send the email. Try again."

Errors: a non-2xx reply or a network failure shows "We couldn't send the email. Check your connection and try again."

## 5. Node map

| Node | Type | What it does |
|---|---|---|
| Webhook | Webhook (POST, responseNode, header auth) | Receives the payload. |
| Prepare Email | Code | Builds the email body from the option, the changes and the total. Attaches both pictures. Adds the brief only when `brief` is not `null`. |
| Is Error | If | Sends a failed build to `Respond Error`. Good payloads go to `Send Email`. |
| Send Email | Gmail | Sends the email to `to.email`. Credential `Gmail account`. |
| Respond OK | Respond to Webhook | Returns `{ ok: true }`. |
| Respond Error | Respond to Webhook | Returns `{ ok: false }` with a short error. |

## 6. Models and limits

- No model is used. This workflow sends email only.
- The email's sender and subject are set in the Gmail node and in the payload's `subject`.

## 7. Rules

- The email says what the design is: "Your RoomCove room design". It does not claim the picture is a plan to scale. The image is labelled an impression, as on the page.
- Prices in the email are the same estimates shown on the page. Label them as estimates.
- The brief is included only when the visitor asks for it.
- Names and addresses are not logged by the workflow. Keep it that way when editing.

## 8. Errors

| Case | App message |
|---|---|
| Payload check fails | "We couldn't send the email. Try again." |
| Gmail refuses or fails | "We couldn't send the email. Try again." |
| Network failure | "We couldn't send the email. Check your connection and try again." |

## 9. Checks

- Live workflow is published. Not changed in the latest pass.
- **Not tested** end to end in this pass. Send one test email to an address the team owns, and record the result here. Do not record the address.

## 10. Open items

- Send one test email with the brief included, and one without.
- Check the picture attachments open in a phone mail app.
- Confirm the feature is switched off when `N8N_EMAIL_WEBHOOK_URL` is unset (the form must not appear).
