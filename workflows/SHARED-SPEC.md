# n8n workflows: shared spec

Four workflows run behind n8n Cloud. The web app calls them over HTTPS webhooks. Each workflow's own spec sits next to its definition:

| Workflow | Folder | Webhook path | Spec |
|---|---|---|---|
| roomcove-brief-generation | `brief-generation/` | `POST /webhook/room-brief` | [spec](brief-generation/spec.md) |
| roomcove-ask-model | `ask-model/` | `POST /webhook/room-ask` | [spec](ask-model/spec.md) |
| roomcove-image-generation | `image-generation/` | `POST /webhook/room-image` | [spec](image-generation/spec.md) |
| roomcove-email-redesign | `email-redesign/` | `POST /webhook/room-email` | [spec](email-redesign/spec.md) |

The `workflow.json` file in each folder is the source of truth. Edit it there, then push it to n8n. Do not edit the workflow only in the n8n editor.

## How changes are made

- Build and change workflows through the **n8n MCP connector only** (`create_workflow_from_code`, `update_workflow`, `publish_workflow`). Do not call the n8n REST API with a key. The key has not been provided.
- Read `get_user_preferences` and `get_instance_context` before a change. Call `get_workflow_sdk_reference` and `get_workflow_best_practices` before creating a workflow.
- After each change, republish the workflow and check that the active version id matches the one recorded in the spec.
- Keep node names exactly as in the spec. The app does not read node names, but the spec and the expressions use them (for example `$('Settings')`).

## Conventions every workflow follows

1. **Trigger.** A Webhook node, `POST`, `responseMode: responseNode`. Response goes back through a `Respond to Webhook` node.
2. **Authentication.** Header auth using the credential `RoomCove:X-Webhook-Secret`. The app sends the header `X-Webhook-Secret` when `N8N_WEBHOOK_SECRET` is set. Requests without the right secret are rejected by the Webhook node.
3. **Settings node.** A `Set` node named `Settings` holds model names and limits. Expressions read them with `$('Settings').first().json.<field>`. Change a model by editing this node, not the request nodes.
4. **Google calls.** `HTTP Request` nodes call `https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent`. They use the credential `RoomCove:X-Google-API-Key`. Google is the main path.
5. **Request checks.** A `Code` node named `Check Request` validates the body and sets an error when it is wrong. An `If` node named `Is Error` sends errors to a response node.
6. **Responses.** Success returns JSON. Errors return JSON with an `error` field, and the app shows its own message (see the UI spec, section 7). Do not return raw provider errors to the visitor.
7. **Fallback.** The 1min.AI fallback is parked. Do not add it. Google is the only provider in these workflows.

## Credentials (n8n Cloud, personal project)

| Name in n8n | Used by | Purpose |
|---|---|---|
| `RoomCove:X-Webhook-Secret` | All four Webhook nodes | Header auth for the app's calls. |
| `RoomCove:X-Google-API-Key` | Brief, ask, image | Google Gemini calls. |
| `Gmail account` | Email | Sends the redesign email. |

Credential values are never written in a spec, a `workflow.json` file, a commit, or a chat message. Refer to a credential by its name only.

## Environment variables in the web app

| Variable | Points to |
|---|---|
| `N8N_BRIEF_WEBHOOK_URL` | `roomcove-brief-generation` |
| `N8N_ASK_WEBHOOK_URL` | `roomcove-ask-model` |
| `N8N_REDESIGN_WEBHOOK_URL` | `roomcove-image-generation` |
| `N8N_EMAIL_WEBHOOK_URL` | `roomcove-email-redesign` (feature is off when unset) |
| `N8N_WEBHOOK_SECRET` | Sent as `X-Webhook-Secret` to all four |

Set these in Vercel when the app is deployed. The old 1min.AI and FLUX variables are removed.

## Spec template for a new workflow

Every new workflow spec in this folder uses these headings, in this order:

1. **Purpose.** One paragraph, plain words.
2. **Trigger and address.** Method, path, env variable.
3. **Request.** JSON shape with field types. Size limits.
4. **Response.** JSON shape on success, JSON on each error.
5. **Node map.** Each node, its type, what it does. Name the branch of each `If` node.
6. **Models and limits.** Values in the `Settings` node.
7. **Rules for the AI.** Any prompt or brief rules, with the reason for each rule.
8. **Errors.** Every error the workflow can return, and what the app shows.
9. **Checks.** What was tested, and by whom. Say "not tested" when it was not.
10. **Open items.**
