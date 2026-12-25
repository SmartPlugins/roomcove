import type { Network } from "../lib/ai/http.ts";

export type Call = { url: string; method: string; headers: Headers; body: unknown };

/** Answers requests from a list, in order, and records them. Nothing reaches the network. */
export function fakeNetwork(replies: (object | Uint8Array<ArrayBuffer> | number)[]) {
  const calls: Call[] = [];
  let time = 0;
  const network: Network = {
    now: () => time,
    wait: async (ms) => void (time += ms),
    fetch: async (input, init = {}) => {
      const body = typeof init.body === "string" ? JSON.parse(init.body) : init.body;
      calls.push({ url: String(input), method: init.method ?? "GET", headers: new Headers(init.headers), body });
      const reply = replies.length > 1 ? replies.shift()! : replies[0];
      if (typeof reply === "number") return new Response("secret details", { status: reply });
      return reply instanceof Uint8Array ? new Response(new Uint8Array(reply)) : Response.json(reply);
    },
  };
  return { network, calls };
}
