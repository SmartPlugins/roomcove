import { AiError } from "./types.ts";

/** Replaced in tests, so no test reaches the network or waits. */
export type Network = { fetch: typeof fetch; wait: (ms: number) => Promise<void>; now: () => number };

export const realNetwork: Network = {
  fetch: (input, init) => fetch(input, init),
  wait: (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
  now: () => Date.now(),
};

const REQUEST_TIMEOUT_MS = 120_000;

export async function requestJson(network: Network, provider: string, url: string, init: RequestInit = {}): Promise<unknown> {
  const response = await send(network, provider, url, init);
  try {
    return await response.json();
  } catch {
    throw new AiError(`${provider} sent a reply we couldn't read.`);
  }
}

/** Downloads a finished image. No key is sent, because the address already carries its own access. */
export async function download(network: Network, provider: string, url: unknown): Promise<Uint8Array> {
  if (typeof url !== "string" || !url.startsWith("https://")) throw new AiError(`${provider} sent no image.`);
  const response = await send(network, provider, url, {});
  return new Uint8Array(await response.arrayBuffer());
}

async function send(network: Network, provider: string, url: string, init: RequestInit) {
  let response: Response;
  try {
    response = await network.fetch(url, { signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS), ...init });
  } catch {
    throw new AiError(`${provider} couldn't be reached.`);
  }
  if (!response.ok) throw new AiError(`${provider} refused the request (${response.status}).${hint(response.status)}`);
  return response;
}

function hint(status: number) {
  if (status === 401 || status === 403) return " Check the API key.";
  if (status === 402) return " The account has no credits left.";
  if (status === 429) return " Too many requests; wait a moment.";
  return "";
}

/** Reads a nested value from a reply without trusting its shape. */
export function dig(value: unknown, ...path: (string | number)[]): unknown {
  return path.reduce<unknown>((current, key) => (typeof current === "object" && current !== null ? (current as Record<string | number, unknown>)[key] : undefined), value);
}
