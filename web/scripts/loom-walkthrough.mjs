// Drives the RoomCove demo for the Loom recording, following hackathon/deck/loom-script.md.
// It pauses at each part of the script so the narration can match the screen.
// Screenshots go to a folder, so a backup of each step is kept.
//
// Setup, once:   npm install --no-save playwright && npx playwright install chromium
// Run:           node --env-file-if-exists=.env.local scripts/loom-walkthrough.mjs
//
// Environment:
//   BASE_URL     the app address, default http://localhost:3000
//   ROOM_PHOTO   path to one room photo (JPEG, PNG, WebP or HEIC)
//   PAUSE_MS     pause at each part of the script, default 3000
//   OUT_DIR      where screenshots go, default hackathon/deck/walkthrough-shots

import { mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium, devices } from "playwright";

const here = path.dirname(fileURLToPath(import.meta.url));
const baseUrl = (process.env.BASE_URL ?? "http://localhost:3000").replace(/\/+$/, "");
const roomPhoto = process.env.ROOM_PHOTO;
const pauseMs = Number(process.env.PAUSE_MS ?? 3000);
const outDir = process.env.OUT_DIR ?? path.join(here, "..", "..", "hackathon", "deck", "walkthrough-shots");

if (!roomPhoto) throw new Error("Set ROOM_PHOTO to the path of one room photo.");

const pause = (ms = pauseMs) => new Promise((resolve) => setTimeout(resolve, ms));
let shot = 0;
const snap = async (page, name) => {
  shot += 1;
  await page.screenshot({ path: path.join(outDir, `${String(shot).padStart(2, "0")}-${name}.png`) });
};

await mkdir(outDir, { recursive: true });

// The phone view, as the judges will see it in the demo video.
const browser = await chromium.launch({ headless: false, slowMo: 250 });
const context = await browser.newContext({
  ...devices["iPhone 13"],
  recordVideo: { dir: outDir, size: { width: 390, height: 844 } },
});
const page = await context.newPage();

try {
  // 0:00 to 0:25: the problem and promise. The home page is shown while you speak.
  await page.goto(`${baseUrl}/`);
  await pause();

  // 0:25 to 0:40: the promise, with the core feature and the two small ones. Start a new room while you say it.
  await page.goto(`${baseUrl}/start`);
  await snap(page, "start");
  await pause();

  // 0:40 to 2:55: the live demo on the phone, starting with the upload.
  await page.locator('input[type="file"]').first().setInputFiles(roomPhoto);
  await pause(1500);
  await snap(page, "photo-added");

  await page.getByLabel("Budget in US dollars").fill("1500");
  await page.getByLabel("What would you like to change?").fill("Something warmer, with more storage");
  await pause();
  await snap(page, "form-filled");

  // Voice entry is not in this run. The script's voice step is recorded separately.
  await page.getByRole("button", { name: "Save my room" }).click();
  await page.waitForURL(/\/room\/[^/]+$/, { timeout: 60_000 });
  await pause();

  // Brief: the AI step. The brief page opens when it is ready.
  await page.getByRole("button", { name: "See the brief" }).click();
  await page.waitForURL(/\/room\/[^/]+\/brief$/, { timeout: 240_000 });
  await snap(page, "brief");
  await pause(); // read the summary aloud here

  await page.locator("form button[type=submit]").first().click();
  await page.waitForURL(/\/room\/[^/]+\/options$/, { timeout: 240_000 });
  await snap(page, "options");
  await pause(); // show the three options, and untick one item

  // Result: the AI image step, then the before/after slider.
  await page.getByRole("radiogroup", { name: "Options" }).getByRole("radio").first().click();
  await page.getByRole("button", { name: /redesign/i }).click();
  await page.waitForURL(/\/room\/[^/]+\/result$/, { timeout: 240_000 });
  await snap(page, "result");

  // 3:25 to 4:05: status, what comes next and the close, spoken over the result. Drag the slider across the room.
  const slider = page.getByRole("slider").first();
  await slider.fill("30");
  await pause(1500);
  await slider.fill("70");
  await pause();
  await snap(page, "slider");
} catch (error) {
  console.error(`Walkthrough stopped: ${error instanceof Error ? error.message : error}`);
  await snap(page, "stopped");
  process.exitCode = 1;
} finally {
  await context.close();
  await browser.close();
}
