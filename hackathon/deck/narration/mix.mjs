// Lays each beat's narration clip onto the Playwright recording, at the time that beat appears on screen.
//
// Inputs:
//   --run <folder>      the walkthrough output folder: the page@*.webm video and timeline.json
//   --audio <folder>    the per-beat clips, default hackathon/deck/narration/audio (<beat id>.mp3)
//   --ffmpeg <path>     ffmpeg with libx264 and aac, default "ffmpeg"
//   --allow-missing     skip beats with no clip instead of stopping
//
// Output: <run>/narrated.mp4 (video and the mixed narration) and <run>/mix-report.json (one row per beat).
//
// Timing: timeline.json measures beat times from the moment Enter was pressed. The video starts
// videoOffsetMs earlier (when the page opened), so a beat's position in the video is startMs + videoOffsetMs.

import { execFile } from "node:child_process";
import { access, readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { promisify } from "node:util";
import { fileURLToPath } from "node:url";

const run = promisify(execFile);
const here = path.dirname(fileURLToPath(import.meta.url));

const arg = (name, fallback) => {
  const index = process.argv.indexOf(`--${name}`);
  return index === -1 ? fallback : process.argv[index + 1];
};
const runDir = arg("run");
const audioDir = arg("audio", path.join(here, "audio"));
const ffmpeg = arg("ffmpeg", "ffmpeg");
const allowMissing = process.argv.includes("--allow-missing");
if (!runDir) throw new Error("Pass --run <walkthrough output folder>.");

const exists = (file) => access(file).then(() => true, () => false);
const seconds = (ms) => (ms / 1000).toFixed(2);

// Length of an audio or video file, in milliseconds, read with ffprobe next to ffmpeg.
const durationMs = async (file) => {
  const probe = ffmpeg === "ffmpeg" ? "ffprobe" : ffmpeg.replace(/ffmpeg(\.exe)?$/i, "ffprobe$1");
  const { stdout } = await run(probe, ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", file]);
  return Math.round(Number(stdout.trim()) * 1000);
};

const timeline = JSON.parse(await readFile(path.join(runDir, "timeline.json"), "utf8"));
const videoName = (await readdir(runDir)).find((name) => /^page@.*\.webm$/.test(name));
if (!videoName) throw new Error(`No page@*.webm video in ${runDir}.`);
const video = path.join(runDir, videoName);
const videoMs = await durationMs(video);

const rows = [];
for (const beat of timeline.beats) {
  const clip = path.join(audioDir, `${beat.id}.mp3`);
  const row = { id: beat.id, videoStartS: null, clipS: null, slotS: null, warnings: [] };
  row.slotS = (beat.sectionEndMs - beat.sectionStartMs) / 1000;
  if (!(await exists(clip))) {
    if (!allowMissing) throw new Error(`No clip for "${beat.id}" at ${clip}. Generate it, or pass --allow-missing.`);
    row.warnings.push("no clip, skipped");
    rows.push(row);
    continue;
  }
  row.clip = clip;
  row.videoStartMs = beat.startMs + timeline.videoOffsetMs;
  row.videoStartS = row.videoStartMs / 1000;
  row.clipMs = await durationMs(clip);
  row.clipS = row.clipMs / 1000;
  const clipEndMs = row.videoStartMs + row.clipMs;
  // The narration should finish inside its own section, so it does not run into the next beat.
  if (row.clipMs > beat.sectionEndMs - beat.sectionStartMs) row.warnings.push(`clip is longer than its ${row.slotS}s section`);
  if (clipEndMs > videoMs) row.warnings.push("clip runs past the end of the video");
  rows.push(row);
}

const placed = rows.filter((row) => row.clip);
if (placed.length === 0) throw new Error("No clips to mix.");

// One adelay per clip, then amix. Clips are placed by their start time; they do not overlap, so amix only sums silence.
const inputs = placed.flatMap((row) => ["-i", row.clip]);
const filters = placed.map((row, index) => `[${index + 1}:a]adelay=${Math.round(row.videoStartMs)}:all=1[a${index}]`);
const mixInputs = placed.map((_, index) => `[a${index}]`).join("");
const filter = `${filters.join(";")};${mixInputs}amix=inputs=${placed.length}:duration=longest:normalize=0[aout]`;

const output = path.join(runDir, "narrated.mp4");
await run(ffmpeg, [
  "-y",
  "-i", video,
  ...inputs,
  "-filter_complex", filter,
  "-map", "0:v:0",
  "-map", "[aout]",
  "-t", seconds(videoMs),
  "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-pix_fmt", "yuv420p",
  "-c:a", "aac", "-b:a", "192k",
  "-movflags", "+faststart",
  output,
], { maxBuffer: 64 * 1024 * 1024 });

const report = {
  video: videoName,
  videoMs,
  videoOffsetMs: timeline.videoOffsetMs,
  timelineEndMs: timeline.beats.at(-1).endMs,
  output: path.basename(output),
  beats: rows.map(({ clip, ...row }) => row),
};
await writeFile(path.join(runDir, "mix-report.json"), `${JSON.stringify(report, null, 2)}\n`);

console.log(`video ${seconds(videoMs)}s, timeline ends at ${seconds(timeline.beats.at(-1).endMs)}s, video offset ${seconds(timeline.videoOffsetMs)}s`);
for (const row of rows) {
  const warn = row.warnings.length ? `  <- ${row.warnings.join("; ")}` : "";
  const start = row.videoStartS === null ? "   -  " : row.videoStartS.toFixed(2).padStart(6);
  const clip = row.clipS === null ? "  -  " : row.clipS.toFixed(2).padStart(5);
  console.log(`${row.id.padEnd(9)} at ${start}s  clip ${clip}s  slot ${row.slotS.toFixed(1).padStart(5)}s${warn}`);
}
console.log(`wrote ${output}`);
