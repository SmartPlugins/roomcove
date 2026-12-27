// Drives the RoomCove demo for the Loom recording, following hackathon/deck/narration/beats.json.
// The recording is the desktop view. The mobile view runs inside the result section, in the same recording.
// Each beat runs one step, then holds until the end of its section, so the video runs on the script's timeline.
// Real start and end times go to timeline.json, so the voice-over can be laid on the recording at the same offsets
// (see hackathon/deck/narration/README.md). Screenshots go to a folder, so a backup of each step is kept.
//
// Setup, once:   npm install --no-save playwright && npx playwright install chromium
// Run:           node --env-file-if-exists=.env.local scripts/loom-walkthrough.mjs
//
// Environment:
//   BASE_URL       the app address, default http://localhost:3000
//   ROOM_PHOTO     path to one room photo (JPEG, PNG, WebP or HEIC)
//   NARRATION_WPM  speaking pace used to check that each beat's narration fits its section, default 150
//   OUT_DIR        where screenshots, the video and timeline.json go, default hackathon/deck/walkthrough-shots

import { mkdir, readFile, writeFile } from "node:fs/promises";
import readline from "node:readline/promises";
import { stdin, stdout } from "node:process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { narrationMs } from "./narration-timing.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.join(here, "..", "..");
const baseUrl = (process.env.BASE_URL ?? "http://localhost:3000").replace(/\/+$/, "");
const roomPhoto = process.env.ROOM_PHOTO;
const wpm = Number(process.env.NARRATION_WPM ?? 150);
const outDir = process.env.OUT_DIR ?? path.join(repoRoot, "hackathon", "deck", "walkthrough-shots");
const beatsPath = path.join(repoRoot, "hackathon", "deck", "narration", "beats.json");

const desktop = { width: 1920, height: 1080 };
const phone = { width: 390, height: 844 };

// The media-room brief the demo types into Room Studio.
const mediaRoomBrief =
  "I'm looking at building a media center with a projector, a home theatre, and theatre seating for five. I'd like a darker feel for the movie experience, with blinds to block out light when needed. A rug below the seating, and a 7.2 speaker system, and a wine cabinet.";
// Budget for the demo room.
const budgetUsd = "8000";

if (!roomPhoto) throw new Error("Set ROOM_PHOTO to the path of one room photo.");

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const toSeconds = (clock) => {
  const [minutes, seconds] = clock.trim().split(":").map(Number);
  return minutes * 60 + seconds;
};
// "2:35 to 2:55" -> the section's start and end, in milliseconds from the start of the recording.
const sectionWindow = (section) => {
  const [from, to] = section.split(" to ");
  return { startMs: toSeconds(from) * 1000, endMs: toSeconds(to) * 1000 };
};

let shot = 0;
// The page the phone view was opened from, so the desktop step can go back to it.
let mobileReturnUrl;
const snap = async (page, name) => {
  shot += 1;
  await page.screenshot({ path: path.join(outDir, `${String(shot).padStart(2, "0")}-${name}.png`) });
};

// Moves the mouse in small steps, so the visible cursor travels across the screen the way a person's would.
const moveMouseTo = async (page, locator) => {
  const box = await locator.first().boundingBox();
  if (!box) return;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 20 });
  await sleep(120);
};

// Scrolls with the mouse wheel in small steps, the way a person does, instead of jumping.
const scrollBy = async (page, distance) => {
  let remaining = distance;
  while (remaining !== 0) {
    const step = Math.sign(remaining) * Math.min(Math.abs(remaining), 60);
    await page.mouse.wheel(0, step);
    remaining -= step;
    await sleep(25);
  }
  await sleep(120);
};

// Scrolls until the element sits a little above the middle of the window, then moves the cursor onto it.
const humanScrollTo = async (page, locator) => {
  const target = locator.first();
  for (let attempt = 0; attempt < 80; attempt += 1) {
    const offset = await target.evaluate((el) => {
      const box = el.getBoundingClientRect();
      return box.top + box.height / 2 - window.innerHeight * 0.4;
    });
    if (Math.abs(offset) < 12) break;
    await scrollBy(page, Math.max(-240, Math.min(240, offset)));
  }
  await moveMouseTo(page, target);
};

const scrollToBottom = async (page) => {
  for (let attempt = 0; attempt < 60; attempt += 1) {
    const atBottom = await page.evaluate(() => window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4);
    if (atBottom) return;
    await scrollBy(page, 240);
  }
};

const scrollToTop = async (page) => {
  for (let attempt = 0; attempt < 60; attempt += 1) {
    const y = await page.evaluate(() => window.scrollY);
    if (y <= 0) return;
    await scrollBy(page, -Math.min(y, 240));
  }
};

// Walks through the cards or list items in a section, pausing on each so the viewer can read it.
// The pause per item is sized so the walk fills the rest of the beat's section of the script.
const dwellThrough = async (page, section, beat) => {
  const slot = sectionWindow(beat.section);
  // A carousel: pause on each card, then press Next to bring up the following one.
  const next = section.getByRole("button", { name: "Next card" }).first();
  if ((await next.count()) > 0) {
    const total = Number(await section.locator("[data-count]").first().getAttribute("data-count"));
    const perSlide = Math.max(900, (slot.endMs - elapsed() - 800) / total);
    for (let slide = 0; slide < total; slide += 1) {
      const started = Date.now();
      if (slide > 0) {
        await moveMouseTo(page, next);
        await next.click();
        await sleep(350);
      }
      await sleep(Math.max(0, started + perSlide - Date.now()));
    }
    return;
  }

  const items = section.locator("article, li");
  const count = await items.count();
  if (count === 0) return;
  const perItem = Math.max(900, (slot.endMs - elapsed() - 800) / count);
  for (let index = 0; index < count; index += 1) {
    const started = Date.now();
    await humanScrollTo(page, items.nth(index));
    await sleep(Math.max(0, started + perItem - Date.now()));
  }
};

// Presses Next on the intro deck until the heading is on screen. Each slide stays a moment, and the cursor moves to Next first.
const advanceTo = async (page, heading) => {
  const next = page.getByRole("button", { name: "Next slide" });
  for (let step = 0; step < 12; step += 1) {
    if (await heading.isVisible()) return;
    await sleep(1200);
    await moveMouseTo(page, next);
    await next.click();
    await sleep(500);
  }
};

// Shows a small cursor on the page, so the recording shows where the viewer's pointer is.
const cursorScript = () => {
  const dot = document.createElement("div");
  dot.id = "demo-cursor";
  Object.assign(dot.style, {
    position: "fixed",
    left: "0px",
    top: "0px",
    width: "22px",
    height: "22px",
    marginLeft: "-11px",
    marginTop: "-11px",
    borderRadius: "50%",
    background: "rgba(214, 110, 80, 0.6)",
    border: "2px solid #fff",
    boxShadow: "0 2px 8px rgba(0, 0, 0, 0.35)",
    zIndex: "2147483646",
    pointerEvents: "none",
  });
  const attach = () => {
    if (document.body && !document.getElementById("demo-cursor")) document.body.appendChild(dot);
  };
  document.addEventListener(
    "mousemove",
    (event) => {
      attach();
      dot.style.left = `${event.clientX}px`;
      dot.style.top = `${event.clientY}px`;
    },
    true,
  );
  document.addEventListener("DOMContentLoaded", attach);
};

// One function per step name used in beats.json. A "hold" step does nothing on screen.
const makeSteps = (page) => ({
  hold: async () => {},

  // The intro deck, opened on its first slide. Holds on it, then moves on to the slide named in the beat.
  intro: async (beat) => {
    await page.goto(`${baseUrl}/intro`);
    await snap(page, "intro");
    await sleep(2500);
    await advanceTo(page, page.getByRole("heading", { name: beat.heading }).first());
    await snap(page, beat.id);
  },

  // Moves through the deck to the slide with the heading named in the beat.
  scrollTo: async (beat) => {
    await advanceTo(page, page.getByRole("heading", { name: beat.heading }).first());
    await snap(page, beat.id);
  },

  // Back through the deck to the first slide of the intro, for the promise. Presses Previous, so the move is visible.
  top: async () => {
    const previous = page.getByRole("button", { name: "Previous slide" });
    const hero = page.getByRole("heading", { name: "See what the room can become" }).first();
    for (let step = 0; step < 12 && !(await hero.isVisible()); step += 1) {
      await moveMouseTo(page, previous);
      await previous.click();
      await sleep(900);
    }
    await sleep(800);
  },

  // Quick pass: the intro's closing button, two seconds on the home page, the steps, then Room Studio.
  homeQuick: async () => {
    await advanceTo(page, page.getByRole("heading", { name: "Start with one room." }).first());
    const startButton = page.getByRole("link", { name: "Start with a room photo" }).first();
    await moveMouseTo(page, startButton);
    await startButton.click();
    await page.waitForURL((url) => url.pathname === "/", { timeout: 30_000 });
    await sleep(2000);
    await snap(page, "home");
    await humanScrollTo(page, page.getByRole("heading", { name: "From one photo to a plan you can follow" }).first());
    await scrollToBottom(page);
    const studioLink = page.getByRole("contentinfo").getByRole("link", { name: "Room Studio" });
    await moveMouseTo(page, studioLink);
    await sleep(600);
    await studioLink.click();
    await page.waitForURL(/\/start$/, { timeout: 30_000 });
    await snap(page, "room-studio");
  },

  // Room Studio details, typed as a homeowner would describe a media room.
  // Each field is scrolled into view, the cursor moves onto it, and the value is typed at a person's pace.
  studioDetails: async () => {
    const pick = async (field, value) => {
      await humanScrollTo(page, field);
      await sleep(500);
      await field.selectOption(value);
      await sleep(700);
    };
    await pick(page.locator("#room-type"), "living room");
    await pick(page.locator("#style"), "modern");
    await pick(page.locator("#mood"), "cosy");

    const budget = page.getByLabel("Budget in US dollars");
    await humanScrollTo(page, budget);
    await budget.click();
    await budget.fill("");
    await budget.pressSequentially(budgetUsd, { delay: 180 });
    await sleep(600);

    const ideas = page.getByLabel("What would you like to change?");
    await humanScrollTo(page, ideas);
    await ideas.click();
    await ideas.pressSequentially(mediaRoomBrief, { delay: 35 });
    await sleep(800);
    await snap(page, "form-details");
  },

  upload: async () => {
    await page.locator('input[type="file"]').first().setInputFiles(roomPhoto);
    await sleep(1500);
    await snap(page, "photo-added");
    await page.getByRole("button", { name: "Save my room" }).click();
    await page.waitForURL(/\/room\/[^/]+$/, { timeout: 60_000 });
  },

  brief: async () => {
    await page.getByRole("button", { name: "See the brief" }).click();
    await page.waitForURL(/\/room\/[^/]+\/brief$/, { timeout: 240_000 });
    await snap(page, "brief");
  },

  options: async () => {
    await page.locator("form button[type=submit]").first().click();
    await page.waitForURL(/\/room\/[^/]+\/options$/, { timeout: 240_000 });
    await snap(page, "options");
  },

  result: async () => {
    await page.getByRole("radiogroup", { name: "Options" }).getByRole("radio").first().click();
    await page.getByRole("button", { name: /redesign/i }).click();
    await page.waitForURL(/\/room\/[^/]+\/result$/, { timeout: 240_000 });
    await snap(page, "result");
    const slider = page.getByRole("slider").first();
    await slider.fill("30");
    await sleep(1500);
    await slider.fill("70");
  },

  // Same page at phone width, in the same recording. The slider is dragged with a thumb-sized step.
  mobile: async () => {
    // The window stays maximized. The current page is shown in a phone-sized iframe (390 x 844), centred on a dark
    // backdrop, so the app lays out at phone width and the view sits in the middle of the screen.
    mobileReturnUrl = page.url();
    const appUrl = mobileReturnUrl;
    await page.setContent(`<!doctype html><html><body style="margin:0;height:100vh;background:#1b1b1b;display:flex;align-items:center;justify-content:center">
      <div style="width:418px;height:872px;padding:14px;box-sizing:border-box;border-radius:56px;background:#0b0b0b;box-shadow:0 0 0 2px #333 inset">
        <iframe src="${appUrl}" style="width:390px;height:844px;border:0;border-radius:44px;background:#fff;display:block"></iframe>
      </div></body></html>`);
    const phoneFrame = page.frameLocator("iframe");
    await phoneFrame.locator("body").first().waitFor({ timeout: 60_000 });
    await sleep(1500);
    await snap(page, "mobile-result");
    const slider = phoneFrame.getByRole("slider").first();
    await slider.fill("40");
    await sleep(1200);
    await slider.fill("60");
  },

  // Back to the full desktop page for the rest of the recording.
  desktop: async () => {
    if (mobileReturnUrl) {
      await page.goto(mobileReturnUrl);
      mobileReturnUrl = undefined;
    }
    await sleep(800);
  },

  // Show Room: the gallery, then one checked example. If the example does not open, the beat still runs.
  showRoom: async () => {
    await page.goto(`${baseUrl}/show-room`);
    await sleep(1500);
    await snap(page, "show-room");
    try {
      await page.locator('a[href^="/show-room/"]').first().click({ timeout: 5000 });
      await page.waitForURL(/\/show-room\/.+/, { timeout: 15_000 });
      await snap(page, "show-room-example");
    } catch (error) {
      console.warn(`Show Room example did not open: ${error instanceof Error ? error.message : error}`);
    }
  },

  comingSoon: async () => {
    await page.goto(`${baseUrl}/coming-soon`);
    await snap(page, "coming-soon");
  },
});

// ONLY_BEATS="problem,promise" runs just those beats, in script order. Unset runs the whole walkthrough.
const onlyBeats = process.env.ONLY_BEATS?.split(",").map((id) => id.trim()).filter(Boolean);
const beats = JSON.parse(await readFile(beatsPath, "utf8")).beats.filter((beat) => !onlyBeats || onlyBeats.includes(beat.id));
if (beats.length === 0) throw new Error("ONLY_BEATS matched no beats in beats.json.");
await mkdir(outDir, { recursive: true });

// The desktop view is the recording. The mobile segment is shown inside it.
const browser = await chromium.launch({ headless: false, slowMo: 250, args: ["--start-maximized"] });
// viewport null lets the page fill the maximized window, so the recording uses the full screen.
const context = await browser.newContext({
  viewport: null,
  recordVideo: { dir: outDir, size: desktop },
});
await context.addInitScript(cursorScript);
const page = await context.newPage();
// Maximize the browser window itself; the page then fills the screen.
const cdp = await context.newCDPSession(page);
const { windowId } = await cdp.send("Browser.getWindowForTarget");
await cdp.send("Browser.setWindowBounds", { windowId, bounds: { windowState: "maximized" } });

// Playwright's own video starts when the page opens. Wait here until Loom is recording, then start the timeline.
const pageOpenedAt = Date.now();
const prompt = readline.createInterface({ input: stdin, output: stdout });
await prompt.question("Start the Loom recording, then press Enter here to start the walkthrough. ");
prompt.close();
// Every offset below is measured from this moment.
const recordingStart = Date.now();
const elapsed = () => Date.now() - recordingStart;
const timeline = [];
const steps = makeSteps(page);

try {
  for (const beat of beats) {
    const step = steps[beat.step];
    if (!step) throw new Error(`No step named "${beat.step}" for beat "${beat.id}".`);

    const slot = sectionWindow(beat.section);
    const startMs = elapsed();
    await step(beat);

    // Hold until the end of the beat's section in the script.
    const remaining = slot.endMs - elapsed();
    if (remaining < 0) console.warn(`${beat.id}: ran ${(-remaining / 1000).toFixed(1)}s past the end of its section.`);
    else await sleep(remaining);
    const endMs = elapsed();

    const speakingMs = narrationMs(beat.text, wpm);
    const sectionMs = slot.endMs - slot.startMs;
    if (speakingMs > sectionMs) {
      console.warn(`${beat.id}: narration needs ${(speakingMs / 1000).toFixed(1)}s, but its section is ${(sectionMs / 1000).toFixed(0)}s.`);
    }

    timeline.push({ id: beat.id, section: beat.section, sectionStartMs: slot.startMs, sectionEndMs: slot.endMs, startMs, endMs, screen: beat.screen });
    console.log(`${beat.id.padEnd(9)} section ${beat.section.padEnd(14)} ran ${(startMs / 1000).toFixed(1).padStart(6)}s to ${(endMs / 1000).toFixed(1).padStart(6)}s`);
  }
} catch (error) {
  console.error(`Walkthrough stopped: ${error instanceof Error ? error.message : error}`);
  await snap(page, "stopped");
  process.exitCode = 1;
} finally {
  // videoOffsetMs: how far the Playwright video's first frame is ahead of the timeline (time spent waiting for Enter).
  await writeFile(path.join(outDir, "timeline.json"), `${JSON.stringify({ recordingStart: new Date(recordingStart).toISOString(), videoOffsetMs: recordingStart - pageOpenedAt, beats: timeline }, null, 2)}\n`);
  await context.close();
  await browser.close();
}
