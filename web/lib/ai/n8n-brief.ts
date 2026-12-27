// Room brief through the n8n brief workflow. The workflow holds the brief rules and the model
// call. The app sends the photo and the form answers it needs, then checks the reply.

import type { Answers } from "../room.ts";
import { parseBrief } from "./brief.ts";
import { dig, realNetwork, requestJson, type Network } from "./http.ts";
import { secureWebhookUrl } from "./n8n.ts";
import { AiError, type RoomReader } from "./types.ts";

const PROVIDER = "The n8n brief workflow";

export type N8nBriefSettings = { url: string; secret: string | null };

/** Reads the brief webhook address and its optional secret. */
export function n8nBriefSettings(env: Record<string, string | undefined>): N8nBriefSettings | null {
  const url = secureWebhookUrl(env.N8N_BRIEF_WEBHOOK_URL);
  if (!url) return null;
  return { url, secret: env.N8N_WEBHOOK_SECRET?.trim() || null };
}

export function createN8nBriefReader(settings: N8nBriefSettings, network: Network = realNetwork): RoomReader {
  return {
    async read(photo: Uint8Array, answers: Answers) {
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (settings.secret) headers["X-Webhook-Secret"] = settings.secret;

      // Only the fields the workflow uses leave the app. Budget and measurements stay here.
      const { roomType, style, mood, ideas, mustStay } = answers;
      const reply = await requestJson(network, PROVIDER, settings.url, {
        method: "POST",
        headers,
        body: JSON.stringify({ photo: Buffer.from(photo).toString("base64"), answers: { roomType, style, mood, ideas, mustStay } }),
      });

      const brief = dig(reply, "brief");
      if (brief === undefined || brief === null) throw new AiError(`${PROVIDER} sent no brief.`);
      // Only an explicit "no" stops the step. A reply without the field is checked as before.
      if (dig(brief, "is_room") === false) throw new AiError("The photo doesn't show an indoor room.", "not_room");
      const checked = parseBrief(JSON.stringify(brief), answers);
      if (!checked.ok) throw new AiError(`${PROVIDER} sent a brief we can't use.`);
      return checked.value;
    },
  };
}
