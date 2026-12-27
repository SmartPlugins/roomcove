// Writes teleprompter.html: the narration for each beat, with the words lit one by one as they are spoken.
// Open it on a second screen while recording. It needs no server, so open the file directly.
//
// Pacing per beat: the length of its clip in audio/<id>.mp3 when that clip exists, otherwise the
// estimate from narration-timing.mjs (150 words per minute). Each beat starts at its section start in beats.json.
//
// Controls: Space starts or pauses. Click a beat's heading to jump to it, for rehearsal.
// Start it at the same moment as the walkthrough: the walkthrough's clock starts when you press Enter.

import { execFile } from "node:child_process";
import { access, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { promisify } from "node:util";
import { fileURLToPath, pathToFileURL } from "node:url";

const run = promisify(execFile);
const here = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.join(here, "..", "..", "..");
const audioDir = path.join(here, "audio");
const output = path.join(here, "teleprompter.html");

const { narrationMs } = await import(pathToFileURL(path.join(repoRoot, "web", "scripts", "narration-timing.mjs")).href);
const { beats } = JSON.parse(await readFile(path.join(here, "beats.json"), "utf8"));

const exists = (file) => access(file).then(() => true, () => false);

// Length of a clip in milliseconds, or null when there is no clip yet.
const clipMs = async (id) => {
  const file = path.join(audioDir, `${id}.mp3`);
  if (!(await exists(file))) return null;
  const { stdout } = await run("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", file]);
  return Math.round(Number(stdout.trim()) * 1000);
};

const toMs = (clock) => {
  const [minutes, seconds] = clock.trim().split(":").map(Number);
  return (minutes * 60 + seconds) * 1000;
};

const data = [];
for (const beat of beats) {
  const [from, to] = beat.section.split(" to ");
  const words = beat.text.split(/\s+/).filter(Boolean);
  // The lead is the beat's first sentence, the spoken label such as "Problem statement."
  const leadMatch = beat.text.match(/^[^.!?]+[.!?]/);
  const lead = leadMatch ? leadMatch[0].trim() : "";
  const body = leadMatch ? beat.text.slice(leadMatch[0].length).trim() : beat.text;
  const leadCount = lead.split(/\s+/).filter(Boolean).length;
  const fromClip = await clipMs(beat.id);
  data.push({
    id: beat.id,
    section: beat.section,
    startMs: toMs(from),
    endMs: toMs(to),
    speakMs: fromClip ?? narrationMs(beat.text),
    paceSource: fromClip === null ? "estimate" : "clip",
    leadCount,
    lead,
    body,
    words,
  });
}

const page = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>RoomCove narration</title>
<style>
  :root { --sand: #F3EDE4; --ink: #1F2A33; --slate: #6B7780; --terracotta: #C9735A; --teal: #3A6F79; --amber: #F2A65A; }
  * { box-sizing: border-box; }
  body { margin: 0; background: var(--sand); color: var(--ink); font: 20px/1.6 "Inter", system-ui, sans-serif; }
  header { position: sticky; top: 0; z-index: 2; background: rgba(243, 237, 228, 0.96); border-bottom: 1px solid #d9d0c2; padding: 14px 24px; display: flex; align-items: center; gap: 16px; flex-wrap: wrap; }
  header h1 { font-size: 18px; margin: 0 16px 0 0; font-weight: 600; }
  button { font: inherit; font-size: 16px; padding: 8px 16px; border-radius: 999px; border: 1px solid var(--ink); background: #fff; color: var(--ink); cursor: pointer; }
  button.primary { background: var(--ink); color: #fff; }
  #clock { font-variant-numeric: tabular-nums; font-size: 18px; min-width: 110px; }
  #bar { flex: 1 1 200px; height: 8px; background: #e2d9cb; border-radius: 4px; overflow: hidden; min-width: 160px; }
  #bar span { display: block; height: 100%; width: 0; background: var(--teal); }
  #hint { color: var(--slate); font-size: 14px; width: 100%; }
  main { max-width: 760px; margin: 0 auto; padding: 24px 24px 120px; }
  .beat { margin: 0 0 36px; padding: 18px 20px; border-radius: 14px; opacity: 0.45; transition: opacity 0.3s, background 0.3s; }
  .beat.active { opacity: 1; background: #fff; box-shadow: 0 4px 18px rgba(31, 42, 51, 0.08); }
  .beat.done { opacity: 0.7; }
  .beat h2 { font-size: 14px; letter-spacing: 0.08em; text-transform: uppercase; color: var(--teal); margin: 0 0 8px; cursor: pointer; }
  .beat p { margin: 0; font-size: 24px; line-height: 1.55; }
  .w { color: var(--slate); transition: color 0.15s; }
  .beat.done .w { color: var(--ink); }
  /* The lead is the spoken label. It stays bold and teal, even after the beat has been read. */
  .beat .w.lead { color: var(--teal); font-weight: 700; }
  .beat.active .w.lead.said { color: var(--teal); }
  .beat.active .w.lead.now { color: var(--terracotta); }
  .beat.active .w.now { color: var(--terracotta); font-weight: 600; }
  .beat.active .w.said { color: var(--ink); }
  .note { color: var(--slate); font-size: 14px; margin-top: 8px; }
</style>
</head>
<body>
<header>
  <h1>RoomCove narration</h1>
  <button id="toggle" class="primary">Start</button>
  <button id="reset">Reset</button>
  <button id="speakToggle">Speak: on</button>
  <button id="measure">Measure voice</button>
  <div id="clock">0:00.0</div>
  <div id="bar"><span></span></div>
  <div id="hint">Space starts or pauses. Click a beat heading to jump to it. Start this when you press Enter in the walkthrough. The browser voice is for timing checks only; the final narration uses ElevenLabs.</div>
</header>
<main id="script"></main>
<section id="report" hidden style="max-width:760px;margin:0 auto 60px;padding:0 24px;"><h2 style="font-size:16px">Browser voice timing per beat</h2><pre id="reportText" style="font:14px/1.5 ui-monospace,Consolas,monospace;white-space:pre-wrap"></pre></section>
<script type="application/json" id="beats">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>
<script>
  const beats = JSON.parse(document.getElementById("beats").textContent);
  const script = document.getElementById("script");
  const clock = document.getElementById("clock");
  const bar = document.querySelector("#bar span");
  const toggle = document.getElementById("toggle");
  const totalMs = Math.max(...beats.map((b) => b.endMs));

  const blocks = beats.map((beat) => {
    const el = document.createElement("section");
    el.className = "beat";
    const heading = document.createElement("h2");
    heading.textContent = beat.section + "  ·  " + beat.id + (beat.paceSource === "estimate" ? "  ·  estimated timing" : "");
    heading.addEventListener("click", () => seek(beat.startMs));
    const paragraph = document.createElement("p");
    const spans = beat.words.map((word, index) => {
      const span = document.createElement("span");
      span.className = index < beat.leadCount ? "w lead" : "w";
      span.textContent = word + (index < beat.words.length - 1 ? " " : "");
      paragraph.appendChild(span);
      return span;
    });
    el.append(heading, paragraph);
    script.appendChild(el);
    return { el, spans, beat };
  });

  let startedAt = null; // performance.now() when the clock last started
  let offset = 0;       // milliseconds already played before the last start
  let frame = null;
  let activeId = null;

  const now = () => (startedAt === null ? offset : offset + (performance.now() - startedAt));

  const format = (ms) => {
    const total = Math.max(0, ms) / 1000;
    const minutes = Math.floor(total / 60);
    const seconds = (total % 60).toFixed(1).padStart(4, "0");
    return minutes + ":" + seconds;
  };

  const render = () => {
    const t = now();
    clock.textContent = format(t);
    bar.style.width = Math.min(100, (t / totalMs) * 100) + "%";

    let current = null;
    for (const block of blocks) {
      const { beat } = block;
      if (t >= beat.startMs && t < beat.endMs) current = block;
    }

    blocks.forEach((block, index) => {
      const { beat, el, spans } = block;
      const before = t >= beat.endMs;
      const isActive = block === current;
      el.classList.toggle("active", isActive);
      el.classList.toggle("done", before);

      if (before) {
        spans.forEach((s) => { s.classList.add("said"); s.classList.remove("now"); });
      } else if (!isActive) {
        spans.forEach((s) => { s.classList.remove("said", "now"); });
      } else {
        // Light the words in step with the clip: word k of n is lit from k/n of the clip's length.
        const perWord = beat.speakMs / spans.length;
        const local = t - beat.startMs;
        const lit = Math.min(spans.length - 1, Math.floor(local / perWord));
        spans.forEach((s, k) => {
          s.classList.toggle("said", k < lit);
          s.classList.toggle("now", k === lit);
        });
      }

      if (isActive && activeId !== beat.id) {
        activeId = beat.id;
        el.scrollIntoView({ behavior: "smooth", block: "center" });
        if (startedAt !== null) speakBeat(beat);
      }
    });

    if (current === null) activeId = null;
    if (startedAt !== null) frame = requestAnimationFrame(render);
  };

  // Browser speech for timing checks. The lead is read a little slower and higher, then the body.
  const synth = window.speechSynthesis;
  let speakOn = true;
  const utterFor = (text, lead) => {
    const u = new SpeechSynthesisUtterance(text);
    u.rate = lead ? 0.95 : 1;
    u.pitch = lead ? 1.1 : 1;
    return u;
  };
  const speakBeat = (beat) => {
    if (!synth || !speakOn) return;
    synth.cancel();
    if (beat.lead) synth.speak(utterFor(beat.lead, true));
    if (beat.body) synth.speak(utterFor(beat.body, false));
  };

  const start = () => {
    startedAt = performance.now();
    toggle.textContent = "Pause";
    if (synth && synth.paused) synth.resume();
    else if (activeId) {
      const current = beats.find((b) => b.id === activeId);
      if (current) speakBeat(current);
    }
    frame = requestAnimationFrame(render);
  };
  const pause = () => {
    offset = now();
    startedAt = null;
    toggle.textContent = "Start";
    if (synth) synth.pause();
    cancelAnimationFrame(frame);
    render();
  };
  const seek = (ms) => {
    offset = ms;
    if (startedAt !== null) startedAt = performance.now();
    activeId = null;
    if (synth) synth.cancel();
    render();
  };

  // Reads each beat alone and reports how long the browser voice takes, against its section length.
  const measure = async () => {
    if (!synth) return;
    pause();
    seek(0);
    synth.cancel();
    synth.resume();
    const rows = [];
    for (const beat of beats) {
      const began = performance.now();
      await new Promise((resolve) => {
        const parts = [[beat.lead, true], [beat.body, false]].filter(([text]) => text);
        let left = parts.length;
        const done = () => { if (--left === 0) resolve(); };
        for (const [text, lead] of parts) {
          const u = utterFor(text, lead);
          u.onend = done;
          u.onerror = done;
          synth.speak(u);
        }
      });
      const spoken = (performance.now() - began) / 1000;
      const slot = (beat.endMs - beat.startMs) / 1000;
      rows.push(beat.id.padEnd(9) + " spoken " + spoken.toFixed(1).padStart(5) + "s  slot " + slot.toFixed(1).padStart(5) + "s  " + (spoken > slot ? "OVER by " + (spoken - slot).toFixed(1) + "s" : "fits"));
    }
    document.getElementById("reportText").textContent = rows.join("\\n");
    document.getElementById("report").hidden = false;
  };
  document.getElementById("speakToggle").addEventListener("click", (event) => {
    speakOn = !speakOn;
    event.target.textContent = "Speak: " + (speakOn ? "on" : "off");
    if (!speakOn && synth) synth.cancel();
  });
  document.getElementById("measure").addEventListener("click", measure);
  const reset = () => {
    pause();
    offset = 0;
    activeId = null;
    render();
  };

  toggle.addEventListener("click", () => (startedAt === null ? start() : pause()));
  document.getElementById("reset").addEventListener("click", reset);
  document.addEventListener("keydown", (event) => {
    if (event.code === "Space" && event.target === document.body) {
      event.preventDefault();
      startedAt === null ? start() : pause();
    }
  });
  render();
</script>
</body>
</html>
`;

await writeFile(output, page);
console.log(`wrote ${output}`);
for (const beat of data) {
  console.log(`${beat.id.padEnd(9)} ${beat.section.padEnd(14)} ${beat.words.length} words over ${(beat.speakMs / 1000).toFixed(1)}s (${beat.paceSource})`);
}
