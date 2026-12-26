import { createN8nAsker, createN8nExtractor, n8nAskSettings } from "@/lib/ai/n8n-ask";
import { smallestKey } from "@/lib/ai/keys";
import { transcribeClip } from "@/lib/ai/smallest";
import { AiError } from "@/lib/ai/types";
import type { SpokenForm } from "@/lib/ai/speech-form";
import { ipLimitRefusal } from "@/lib/ip-limit";
import { sampleMode } from "@/lib/server-context";

export const maxDuration = 120;

const MAX_AUDIO_BYTES = 10 * 1024 * 1024;
const NO_STORE = { "Cache-Control": "no-store" };
/** What sample mode answers with. No audio is sent anywhere. */
const SAMPLE_FORM: SpokenForm = { budgetUsd: 5000, roomType: "living room", style: "scandinavian", mood: "calm", ideas: "Sample result, no AI used" };

/** Takes one spoken clip and answers with the form fields it could hear. Anything unmatched goes to ideas. */
export async function POST(request: Request) {
  const refusal = await ipLimitRefusal(request, "text");
  if (refusal) return refusal;

  // With sample mode on, nothing is sent to an outside service. The form gets a made-up answer instead.
  if (sampleMode()) {
    const form = await request.formData().catch(() => null);
    if (!form?.get("audio")) return fail("No recording was received.", 400);
    return Response.json({ form: SAMPLE_FORM }, { headers: NO_STORE });
  }

  const smallest = smallestKey();
  const ask = n8nAskSettings(process.env);
  if (!smallest || !ask) return fail("Voice entry isn't set up yet.", 503);

  const form = await request.formData().catch(() => null);
  const audio = form?.get("audio");
  if (!(audio instanceof Blob) || audio.size === 0) return fail("No recording was received.", 400);
  if (audio.size > MAX_AUDIO_BYTES) return fail("That recording is too long. Keep it under a minute.", 413);

  try {
    const transcript = await transcribeClip(smallest, new Uint8Array(await audio.arrayBuffer()), audio.type);
    if (!transcript) return Response.json({ form: spokenNothing("") }, { headers: NO_STORE });

    const spoken = await createN8nExtractor(createN8nAsker(ask)).extract(transcript);
    const matched = spoken.budgetUsd !== null || spoken.roomType !== null || spoken.style !== null || spoken.mood !== null;
    // When nothing matched a field, the whole sentence goes to the change notes, as the person said it.
    const result: SpokenForm = { ...spoken, ideas: matched ? spoken.ideas : transcript };
    return Response.json({ form: result }, { headers: NO_STORE });
  } catch (error) {
    if (error instanceof AiError) return fail(error.message, 502);
    throw error;
  }
}

function spokenNothing(ideas: string): SpokenForm {
  return { budgetUsd: null, roomType: null, style: null, mood: null, ideas };
}

function fail(message: string, status: number) {
  return Response.json({ errors: { form: message } }, { status, headers: NO_STORE });
}
