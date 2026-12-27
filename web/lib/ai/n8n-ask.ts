// Text and vision answers through the n8n ask workflow. The workflow sends the prompt (and the photo,
// when there is one) to Google's model and returns its reply text. The app builds the prompts and
// checks every reply, so the rules stay in the app and the workflow only relays.

import { dig, realNetwork, requestJson, type Network } from "./http.ts";
import { narrowerPrompt, optionsPrompt, parseNarrower, parseOptions } from "./options.ts";
import { parseSpokenForm, spokenFormPrompt } from "./speech-form.ts";
import { secureWebhookUrl } from "./n8n.ts";
import type { Checked } from "./reply.ts";
import { AiError, type OptionWriter, type RoomBrief, type TooWide } from "./types.ts";

const PROVIDER = "The n8n ask workflow";

export type N8nAskSettings = { url: string; secret: string | null };

/** Reads the ask webhook address and its optional secret. */
export function n8nAskSettings(env: Record<string, string | undefined>): N8nAskSettings | null {
  const url = secureWebhookUrl(env.N8N_ASK_WEBHOOK_URL);
  if (!url) return null;
  return { url, secret: env.N8N_WEBHOOK_SECRET?.trim() || null };
}

export type Asker = { ask(prompt: string, photo?: Uint8Array): Promise<string> };

export function createN8nAsker(settings: N8nAskSettings, network: Network = realNetwork): Asker {
  return {
    async ask(prompt, photo) {
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (settings.secret) headers["X-Webhook-Secret"] = settings.secret;

      const reply = await requestJson(network, PROVIDER, settings.url, {
        method: "POST",
        headers,
        body: JSON.stringify({ prompt, photo: photo ? Buffer.from(photo).toString("base64") : null }),
      });

      const text = dig(reply, "text");
      if (typeof text !== "string" || text.length === 0) throw new AiError(`${PROVIDER} sent no answer.`);
      return text;
    },
  };
}

/** Asks, checks the reply, and asks once more with the problems listed when it can't be used. */
async function askChecked<T>(
  asker: Asker,
  photo: Uint8Array | undefined,
  prompt: (problems: string[]) => string,
  check: (reply: string) => Checked<T>,
  attempts = 2,
): Promise<T> {
  let problems: string[] = [];
  for (let attempt = 1; attempt <= attempts; attempt++) {
    const result = check(await asker.ask(prompt(problems), photo));
    if (result.ok) return result.value;
    problems = result.problems;
  }
  throw new AiError(`${PROVIDER} sent an answer we can't use: ${problems.join(" ")}`);
}

/** The three options, drafted from the photo and the brief. Code checks them afterwards. */
export function createN8nWriter(asker: Asker): OptionWriter {
  return {
    write: (photo, brief: RoomBrief) => askChecked(asker, photo, (problems) => optionsPrompt(brief, problems), (reply) => parseOptions(reply, brief)),
    findNarrower: (brief: RoomBrief, items: TooWide[]) =>
      askChecked(asker, undefined, () => narrowerPrompt(brief, items), (reply) => parseNarrower(reply, brief, items.length), 1),
  };
}

/** Turns a spoken description into form answers. Text only, so no photo is sent. */
export function createN8nExtractor(asker: Asker) {
  return {
    extract: (transcript: string) => askChecked(asker, undefined, (problems) => spokenFormPrompt(transcript, problems), parseSpokenForm),
  };
}
