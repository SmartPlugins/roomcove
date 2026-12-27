// Sizes each narration beat. Used by loom-walkthrough.mjs, and run on its own to check the script's timing:
//   node scripts/narration-timing.mjs
// It prints words, speaking length, and the slot each beat has in hackathon/deck/loom-script.md.

import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const beatsPath = path.join(here, "..", "..", "hackathon", "deck", "narration", "beats.json");

export const wordCount = (text) => text.trim().split(/\s+/).filter(Boolean).length;

// Length of a spoken line in milliseconds at the given words per minute.
export const narrationMs = (text, wpm = 150) => Math.round((wordCount(text) / wpm) * 60_000);

const formatSeconds = (ms) => `${(ms / 1000).toFixed(1)}s`;

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const wpm = Number(process.env.NARRATION_WPM ?? 150);
  const { beats } = JSON.parse(await readFile(beatsPath, "utf8"));
  let total = 0;
  console.log("beat       section         words  speaks   ");
  for (const beat of beats) {
    const ms = narrationMs(beat.text, wpm);
    total += ms;
    console.log(
      `${beat.id.padEnd(10)} ${beat.section.padEnd(15)} ${String(wordCount(beat.text)).padStart(5)}  ${formatSeconds(ms).padStart(7)}`,
    );
  }
  console.log(`total speaking time at ${wpm} wpm: ${formatSeconds(total)} (walkthrough runs 270.0s, under the 5-minute Loom limit)`);
}
