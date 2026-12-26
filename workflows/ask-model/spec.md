# roomcove-ask-model

Workflow id `XUaZg9XnoQSykWd6`. Active version `8e81de12-a67d-46b1-9087-0261fc0c0dae`. Definition: [workflow.json](workflow.json). Shared conventions: [../SHARED-SPEC.md](../SHARED-SPEC.md).

## 1. Purpose

A general question-and-answer step. The app sends a prompt and, optionally, a photo. The workflow asks Gemini and returns the text. It is the path for the voice-to-form step and any future single question, so the app never calls Google directly.

## 2. Trigger and address

- `POST /webhook/room-ask`
- App variable: `N8N_ASK_WEBHOOK_URL`.
- Header: `X-Webhook-Secret` (credential `RoomCove:X-Webhook-Secret`).

## 3. Request

```json
{
  "prompt": "string",
  "photo": "<base64 image, or null>"
}
```

Source: `web/lib/ai/n8n-ask.ts`. `photo` is `null` when the request has no image.

## 4. Response

Success: `{ "text": "string" }`. The app reads `dig(reply, "text")`.

Errors: a non-2xx reply, or a reply without `text`, is treated as an AI failure.

## 5. Node map

| Node | Type | What it does |
|---|---|---|
| Webhook | Webhook (POST, responseNode, header auth) | Receives the request. |
| Settings | Set | `textModel` (`gemini-3.5-flash-lite`). |
| Check Request | Code | Checks `prompt` is a non-empty string and `photo` is base64 or null. |
| Is Error | If | Sends a failed check to `Respond`. Good requests go to `Ask Google`. |
| Ask Google | HTTP Request | Calls Gemini `generateContent`. Credential `RoomCove:X-Google-API-Key`. Error output continues to `Respond` so the error is returned, not lost. |
| Map Google Reply | Code | Takes Gemini's text and returns `{ text }`. |
| Respond | Respond to Webhook | Returns the JSON. Connected from `Ask Google` on its error output and from `Map Google Reply`. |

## 6. Models and limits

- `Settings.textModel`: `gemini-3.5-flash-lite`.
- This workflow has no daily-limit node. The app counts each use against its own text caps.

## 7. Rules for the AI

- The prompt is sent as data. The app is responsible for wording it. The workflow adds no instructions of its own, so the answer depends only on the prompt the app sends.

## 8. Errors

| Case | App message |
|---|---|
| Check fails | The calling step's failure message (for voice, "We couldn't read that. Try again.") |
| Google refuses or cannot be reached | The calling step's failure message |

## 9. Checks

- Published and reachable through the app's voice step (`web/app/api/speech-to-form/route.ts`).
- **Not tested:** the photo path, the error path, and the wrong or missing secret. Test each one with a direct `curl` call that uses the test secret from the n8n credential, and record the result here. Do not put the secret in this file.

## 10. Open items

- Test the photo path with a real image.
- Test the error path: send a request with no `prompt` and check the reply.
- Test a wrong secret and a missing secret. Both must be refused.
