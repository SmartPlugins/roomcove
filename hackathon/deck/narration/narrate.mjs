// Generates one ElevenLabs voice-over clip per beat in beats.json, saved as audio/<id>.mp3.
// Clips that already exist are skipped, so a re-run does not spend credits again. Use --force to regenerate.
//
// Environment (set these in your shell, not in a file that is committed):
//   ELEVENLABS_API_KEY    your ElevenLabs API key (required unless --dry-run)
//   ELEVENLABS_VOICE_ID   the voice to use (required unless --dry-run)
//   ELEVENLABS_MODEL      optional, default eleven_multilingual_v2 (1 credit per character)
//
// Run a character count first, which costs nothing:
//   node hackathon/deck/narration/narrate.mjs --dry-run
// Then generate the clips:
//   node hackathon/deck/narration/narrate.mjs

import { mkdir, readFile, writeFile, access } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const beatsPath = path.join(here, "beats.json");
const audioDir = path.join(here, "audio");
const dryRun = process.argv.includes("--dry-run");
const force = process.argv.includes("--force");
// Audio tags such as [emphatic], [pause] and [calm] work on eleven_v3. The older multilingual model reads them aloud.
// --plain sends the text without tags, for the older model.
const plain = process.argv.includes("--plain");
const model = process.env.ELEVENLABS_MODEL ?? (plain ? "eleven_multilingual_v2" : "eleven_v3");

// The lead (the first sentence, the spoken label) is emphatic and followed by a pause; the body is calm.
const voiceText = (beat) => {
  if (plain) return beat.text;
  const lead = beat.text.match(/^[^.!?]+[.!?]/)?.[0];
  if (!lead) return `[calm] ${beat.text}`;
  const rest = beat.text.slice(lead.length).trim();
  return rest ? `[emphatic] ${lead.trim()} [pause] [calm] ${rest}` : `[emphatic] ${lead.trim()}`;
};

const { beats } = JSON.parse(await readFile(beatsPath, "utf8"));
const totalChars = beats.reduce((sum, beat) => sum + voiceText(beat).length, 0);
console.log(`${beats.length} beats, ${totalChars} characters (about ${totalChars} credits on ${model}).`);

if (dryRun) process.exit(0);

const apiKey = process.env.ELEVENLABS_API_KEY;
const voiceId = process.env.ELEVENLABS_VOICE_ID;
if (!apiKey || !voiceId) {
  throw new Error("Set ELEVENLABS_API_KEY and ELEVENLABS_VOICE_ID before generating clips.");
}

const exists = (file) => access(file).then(() => true, () => false);
await mkdir(audioDir, { recursive: true });

for (const beat of beats) {
  const file = path.join(audioDir, `${beat.id}.mp3`);
  if (!force && (await exists(file))) {
    console.log(`skip ${beat.id} (exists)`);
    continue;
  }

  const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`, {
    method: "POST",
    headers: { "xi-api-key": apiKey, "Content-Type": "application/json", Accept: "audio/mpeg" },
    body: JSON.stringify({ text: voiceText(beat), model_id: model }),
  });
  if (!response.ok) {
    throw new Error(`ElevenLabs returned ${response.status} for "${beat.id}": ${await response.text()}`);
  }

  await writeFile(file, Buffer.from(await response.arrayBuffer()));
  console.log(`wrote ${beat.id} (${voiceText(beat).length} characters)`);
}
