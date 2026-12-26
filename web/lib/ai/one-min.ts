// 1min.AI. API reference: https://docs.1min.ai
// Its replies include account details, so only the fields needed here are read.

import type { Answers } from "../room.ts";
import { briefPrompt, parseBrief } from "./brief.ts";
import { dig, download, realNetwork, requestJson, type Network } from "./http.ts";
import { narrowerPrompt, optionsPrompt, parseNarrower, parseOptions } from "./options.ts";
import { parseSpokenForm, spokenFormPrompt } from "./speech-form.ts";
import type { Checked } from "./reply.ts";
import { AiError, type ImageEditor, type OptionWriter, type RoomReader } from "./types.ts";

const PROVIDER = "1min.AI";
const API = "https://api.1min.ai/api";
const POLL_MS = 5_000;
const LIMIT_MS = 180_000;
const CHAT_MODEL = "gemini-3.8-flash";

export type OneMinEditorModel = "gemini-nano-banana-3" | "black-forest-labs/flux-kontext-pro" | "black-forest-labs/flux-2-pro";

export function createOneMinReader(key: string, network: Network = realNetwork): RoomReader {
  const client = createClient(key, network);
  return {
    async read(photo: Uint8Array, answers: Answers) {
      const image = await client.upload(photo);
      return client.ask((problems) => briefPrompt(answers, problems), (reply) => parseBrief(reply, answers), { images: [image] });
    },
  };
}

export function createOneMinWriter(key: string, network: Network = realNetwork): OptionWriter {
  const client = createClient(key, network);
  return {
    async write(photo, brief) {
      const image = await client.upload(photo);
      return client.ask((problems) => optionsPrompt(brief, problems), (reply) => parseOptions(reply, brief), { images: [image] });
    },
    findNarrower: (brief, items) => client.ask(() => narrowerPrompt(brief, items), (reply) => parseNarrower(reply, brief, items.length), { attempts: 1 }),
  };
}

/** Text only, so no photo is uploaded. Used to turn a spoken description into form answers. */
export function createOneMinExtractor(key: string, network: Network = realNetwork) {
  const client = createClient(key, network);
  return {
    extract: (transcript: string) => client.ask((problems) => spokenFormPrompt(transcript, problems), parseSpokenForm, {}),
  };
}

export function createOneMinEditor(key: string, model: OneMinEditorModel, network: Network = realNetwork): ImageEditor {
  const client = createClient(key, network);

  return {
    model,

    async edit({ photo, instruction, seed }) {
      const imageUrl = await client.upload(photo);
      const settings = editorSettings(model, seed);
      const record = await client.run("features", { type: "IMAGE_EDITOR", model, promptObject: { imageUrl, prompt: instruction, ...settings } });
      const bytes = await download(network, PROVIDER, dig(record, "temporaryUrl"));
      // 1min.AI does not say what a request cost.
      return { bytes, model, seed: "seed" in settings ? seed : null, costUsd: null };
    },
  };
}

function editorSettings(model: OneMinEditorModel, seed: number) {
  if (model === "gemini-nano-banana-3") return { imageSize: "1K" };
  const flux = { aspect_ratio: "match_input_image", prompt_upsampling: false, seed };
  return model === "black-forest-labs/flux-2-pro" ? { ...flux, output_format: "jpg", output_quality: 95 } : { ...flux, format: "jpeg" };
}

function createClient(key: string, network: Network) {
  const headers = { "API-KEY": key };

  const client = {
    /** Returns the stored photo's path, which later requests refer to. */
    async upload(photo: Uint8Array) {
      const body = new FormData();
      body.set("asset", new Blob([new Uint8Array(photo)], { type: "image/jpeg" }), "room.jpg");
      const reply = await requestJson(network, PROVIDER, `${API}/assets`, { method: "POST", headers, body });
      const path = dig(reply, "fileContent", "path");
      if (typeof path !== "string" || !path) throw new AiError(`${PROVIDER} didn't accept the photo.`);
      return path;
    },

    /** Sends a request once, then waits for its result. Asking again would be charged again. */
    async run(endpoint: string, request: object) {
      const deadline = network.now() + LIMIT_MS;
      const body = JSON.stringify(request);
      let reply = await requestJson(network, PROVIDER, `${API}/${endpoint}`, { method: "POST", headers: { ...headers, "Content-Type": "application/json" }, body });
      const id = dig(reply, "aiRecord", "uuid");
      while (dig(reply, "aiRecord", "status") === "PROCESSING") {
        if (network.now() >= deadline) throw new AiError(`${PROVIDER} took too long.`, "slow");
        await network.wait(POLL_MS);
        reply = await requestJson(network, PROVIDER, `${API}/results/${encodeURIComponent(String(id))}`, { headers });
      }
      if (dig(reply, "aiRecord", "status") !== "SUCCESS") throw new AiError(`${PROVIDER} couldn't finish the request.`);
      return dig(reply, "aiRecord");
    },

    /** Asks for JSON and checks it. After a reply that can't be used, it asks once more and says why. */
    async ask<T>(prompt: (problems: string[]) => string, check: (reply: string) => Checked<T>, { images = [], attempts = 2 }: { images?: string[]; attempts?: number }) {
      let problems: string[] = [];
      for (let attempt = 1; attempt <= attempts; attempt++) {
        const record = await client.run("chat-with-ai", {
          type: "UNIFY_CHAT_WITH_AI",
          model: CHAT_MODEL,
          promptObject: { prompt: prompt(problems), ...(images.length > 0 && { attachments: { images } }) },
        });
        const result = check(replyText(record));
        if (result.ok) return result.value;
        problems = result.problems;
      }
      throw new AiError(`${PROVIDER} sent an answer we can't use: ${problems.join(" ")}`);
    },
  };
  return client;
}

function replyText(record: unknown) {
  const parts = dig(record, "aiRecordDetail", "resultObject");
  return Array.isArray(parts) ? parts.join("") : "";
}
