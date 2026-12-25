// Black Forest Labs (FLUX). API reference: https://docs.bfl.ai

import { dig, download, realNetwork, requestJson, type Network } from "./http.ts";
import { AiError, type ImageEditor } from "./types.ts";

const PROVIDER = "Black Forest Labs";
const POLL_MS = 1_000;
const LIMIT_MS = 180_000;
const USD_PER_CREDIT = 0.01;
const STILL_WORKING = ["Pending", "Reasoning", "Generating"];

export type BflModel = "flux-2-pro" | "flux-2-klein-9b";

export function createBflEditor(key: string, model: BflModel, network: Network = realNetwork): ImageEditor {
  const headers = { "x-key": key, "Content-Type": "application/json" };

  return {
    model,

    async edit({ photo, width, height, instruction, seed }) {
      const task = await requestJson(network, PROVIDER, `https://api.bfl.ai/v1/${model}`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          prompt: instruction,
          input_image: Buffer.from(photo).toString("base64"),
          ...outputSize(width, height),
          seed,
          output_format: "jpeg",
          // Stops the instruction being rewritten. FLUX.2 klein never rewrites it and has no such setting.
          ...(model === "flux-2-pro" && { disable_pup: true }),
        }),
      });

      const result = await waitForResult(pollingUrl(task));
      // Results are deleted after 10 minutes, so the image is downloaded straight away.
      const bytes = await download(network, PROVIDER, dig(result, "result", "sample"));
      const credits = dig(result, "cost") ?? dig(task, "cost");
      return { bytes, model, seed, costUsd: typeof credits === "number" ? credits * USD_PER_CREDIT : null };
    },
  };

  async function waitForResult(url: string) {
    const deadline = network.now() + LIMIT_MS;
    while (network.now() < deadline) {
      const result = await requestJson(network, PROVIDER, url, { headers });
      const status = String(dig(result, "status"));
      if (status === "Ready") return result;
      if (status.endsWith("Moderated")) throw new AiError(`${PROVIDER} blocked this photo or request.`, "blocked");
      if (!STILL_WORKING.includes(status)) throw new AiError(`${PROVIDER} couldn't make the image.`);
      await network.wait(POLL_MS);
    }
    throw new AiError(`${PROVIDER} took too long.`, "slow");
  }
}

/** The key goes with each check, so only a Black Forest Labs address is accepted. */
function pollingUrl(task: unknown) {
  const value = dig(task, "polling_url");
  const url = typeof value === "string" && URL.canParse(value) ? new URL(value) : null;
  if (url?.protocol !== "https:" || !url.hostname.endsWith(".bfl.ai")) throw new AiError(`${PROVIDER} sent a reply we couldn't read.`);
  return url.href;
}

/** The photo's proportions at about 1 megapixel, in steps of 16 pixels. */
export function outputSize(width: number, height: number) {
  const scale = Math.sqrt((1024 * 1024) / (width * height));
  const fit = (side: number) => Math.max(64, Math.round((side * scale) / 16) * 16);
  return { width: fit(width), height: fit(height) };
}
