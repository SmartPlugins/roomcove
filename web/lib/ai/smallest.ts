// Smallest AI speech-to-text (Pulse Pro, English). Reference: https://docs.smallest.ai/waves/api-reference/api-reference/speech-to-text/pulse-speech-to-text
// Audio goes up as raw bytes. The reply's `transcription` field holds the text.

import { dig, realNetwork, requestJson, type Network } from "./http.ts";
import { AiError } from "./types.ts";

const PROVIDER = "Smallest AI";
const STT_URL = "https://api.smallest.ai/waves/v1/stt/?model=pulse-pro&language=en";

export async function transcribeClip(key: string, audio: Uint8Array, contentType: string, network: Network = realNetwork): Promise<string> {
  const reply = await requestJson(network, PROVIDER, STT_URL, {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": contentType || "application/octet-stream" },
    body: new Uint8Array(audio),
  });
  const text = dig(reply, "transcription");
  if (typeof text !== "string") throw new AiError(`${PROVIDER} sent no transcript.`);
  return text.trim();
}
