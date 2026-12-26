// n8n image automation. The app sends the photo, the instruction and the room
// brief to an n8n webhook, and the workflow returns the redesigned image.
// The contract is in docs/tech/n8n-image-automation.md.

import { dig, realNetwork, type Network } from "./http.ts";
import { AiError, type EditRequest, type EditedImage, type ImageEditor } from "./types.ts";

const PROVIDER = "The n8n image workflow";
const LIMIT_MS = 240_000;

export type N8nSettings = { url: string; secret: string | null };

/** Reads a webhook address. Only https, or http for a local n8n on this machine. */
export function secureWebhookUrl(value: string | undefined): string | null {
  const url = value?.trim();
  if (!url || !URL.canParse(url)) return null;
  const parsed = new URL(url);
  const local = ["localhost", "127.0.0.1"].includes(parsed.hostname);
  if (parsed.protocol !== "https:" && !(parsed.protocol === "http:" && local)) return null;
  return parsed.href;
}

/** Reads the image webhook address and its optional secret. */
export function n8nSettings(env: Record<string, string | undefined>): N8nSettings | null {
  const url = secureWebhookUrl(env.N8N_REDESIGN_WEBHOOK_URL);
  if (!url) return null;
  return { url, secret: env.N8N_WEBHOOK_SECRET?.trim() || null };
}

export function createN8nEditor(settings: N8nSettings, network: Network = realNetwork): ImageEditor {
  return {
    model: "n8n",

    async edit(request: EditRequest): Promise<EditedImage> {
      const headers: Record<string, string> = { "Content-Type": "application/json", Accept: "application/json, image/*" };
      if (settings.secret) headers["X-Webhook-Secret"] = settings.secret;

      const response = await send(network, settings.url, {
        method: "POST",
        headers,
        body: JSON.stringify({
          photo: Buffer.from(request.photo).toString("base64"),
          width: request.width,
          height: request.height,
          instruction: request.instruction,
          seed: request.seed,
          brief: request.brief ?? null,
        }),
      });

      return readImage(response, request.seed);
    },
  };
}

async function send(network: Network, url: string, init: RequestInit) {
  let response: Response;
  try {
    response = await network.fetch(url, { signal: AbortSignal.timeout(LIMIT_MS), ...init });
  } catch {
    throw new AiError(`${PROVIDER} couldn't be reached.`);
  }
  if (!response.ok) throw new AiError(`${PROVIDER} refused the request (${response.status}).`);
  return response;
}

/** Accepts either a raw image or JSON with the image as base64. Anything else is refused. */
async function readImage(response: Response, seed: number): Promise<EditedImage> {
  const type = response.headers.get("content-type") ?? "";
  if (type.startsWith("image/")) {
    return { bytes: new Uint8Array(await response.arrayBuffer()), model: "n8n", seed: null, costUsd: null };
  }

  let reply: unknown;
  try {
    reply = await response.json();
  } catch {
    throw new AiError(`${PROVIDER} sent a reply we couldn't read.`);
  }
  const image = dig(reply, "image");
  if (typeof image !== "string" || image.length === 0) throw new AiError(`${PROVIDER} sent no image.`);
  const model = dig(reply, "model");
  const cost = dig(reply, "costUsd");
  return {
    bytes: new Uint8Array(Buffer.from(image, "base64")),
    model: typeof model === "string" && model ? model : "n8n",
    seed: typeof dig(reply, "seed") === "number" ? (dig(reply, "seed") as number) : seed,
    costUsd: typeof cost === "number" ? cost : null,
  };
}
