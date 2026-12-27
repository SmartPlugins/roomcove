# roomcove-image-generation

Workflow id `4ge4m4ycGikW7t7h`. Definition: [workflow.json](workflow.json). Shared conventions: [../SHARED-SPEC.md](../SHARED-SPEC.md).

## 1. Purpose

Makes the redesign image. It takes the visitor's room photo and the written instruction for the chosen option, asks Gemini's image model to edit the photo, and returns the new picture.

## 2. Trigger and address

- `POST /webhook/room-image`
- App variable: `N8N_REDESIGN_WEBHOOK_URL`.
- Header: `X-Webhook-Secret` (credential `RoomCove:X-Webhook-Secret`).

## 3. Request

```json
{
  "photo": "<base64 JPEG>",
  "width": 1600,
  "height": 1200,
  "instruction": "string, the edit instruction built by the app",
  "seed": 123456789,
  "brief": { }
}
```

- `instruction` is built in `web/lib/ai/instruction.ts` (`buildEditInstruction`). It says what should be there and never includes prices or the budget.
- `brief` may be `null`.
- Source: `web/lib/ai/n8n.ts`, `createN8nEditor`.

## 4. Response

The app accepts either:

1. **A raw image** with a `Content-Type` of `image/*`. The app takes the bytes as the picture. Model, seed and cost are then unknown (the app records `n8n`).
2. **JSON** with `image` (base64 string), and optionally `model` (string), `seed` (number) and `costUsd` (number).

Anything else is refused. An empty `image` is an error ("sent no image").

The app records the redesign with `model`, `seed`, `costUsd` and the number of seconds taken.

## 5. Node map

| Node | Type | What it does |
|---|---|---|
| Webhook | Webhook (POST, responseNode, header auth) | Receives the request. |
| Settings | Set | `imageModel`, `dailyLimit`. |
| Check Request | Code | Checks `photo`, `instruction`, `width`, `height`. Sets an error if any is missing. |
| Rate Limit | Code | Applies the daily limit in `Settings`. |
| Is Error | If | Sends failed checks or a limit hit to a response node. Good requests go to `Image Model`. |
| Image Model | HTTP Request | Calls Gemini `generateContent` for the image model, with the photo and the instruction. Credential `RoomCove:X-Google-API-Key`. |
| Map Reply | Code | Reads the image from the model's reply and returns `{ image, model, seed, costUsd }`. |
| Respond | Respond to Webhook | Returns the JSON. |

## 6. Models and limits

- `Settings.imageModel`: the Gemini image model name, set in `Settings` only.
- `Settings.dailyLimit`: the workflow's own guard. The app's caps (5 per visitor per day, 20 in total) are the ones the visitor sees.
- Image size and format come from the photo. The app's photo preparation sets the width and height.

## 7. Rules for the AI

- The instruction tells the model what must be in the room and what must stay. It is built by the app from the brief and the chosen option.
- The instruction never mentions money. Costs are shown on the page and are not part of the image.
- The redesign is an impression. The UI says so: "This image is an impression, not a drawing to scale."

## 8. Errors

| Case | App message |
|---|---|
| Check fails | "Something went wrong on our side…" (failed, a try is given back) |
| Limit hit | Limit message (UI spec section 7) |
| Model refused or blocked | "The AI service wouldn't work with this photo or request…" (blocked) |
| Model slow | "This is taking longer than usual…" (slow) |
| Reply has no image | "…sent no image." (failed) |

## 9. Checks

- Live workflow is published. The image and email workflows were not changed in the latest pass.
- **Not tested** against the live model in this pass. Run one option through the app, and record the result here.

## 10. Open items

- Run one real redesign and record the seconds taken, the model name and the cost.
- Confirm that the reply format in `Map Reply` matches the app's reader in `n8n.ts`.
