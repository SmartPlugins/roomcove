// Tries the same edit on each photo in test-photos with every image model that
// has a key, and saves a page that shows the results side by side.
//
//   npm run compare            shows what would be sent, and spends nothing
//   npm run compare -- --yes   makes the paid calls
//
// It uses the 1min.AI models. Add --include-flux-direct to use Black Forest Labs too.
// To use only some models, list parts of their names: --only="nano banana,kontext"
// To use only some photos, list their file names: --photos="sofa.jpg"
//
// To stop before the listed prices add up to more than a limit: --max-credits=425000
//
// To choose the edit for a photo, put a JSON file with the same name beside it
// (sofa.jpg and sofa.json) with any of the fields in DEFAULT_ROOM below.

import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import sharp from "sharp";
import { createBflEditor } from "../lib/ai/bfl.ts";
import { buildEditInstruction } from "../lib/ai/instruction.ts";
import { createOneMinEditor } from "../lib/ai/one-min.ts";
import { detectPhotoType } from "../lib/photo.ts";

const root = path.join(import.meta.dirname, "..");
const photoFolder = path.join(root, "test-photos");
const SEED = 42;
const MAX_PIXELS = 1024 * 1024;

// FLUX direct is optional until the account has credits.
const MODELS = [
  { name: "Nano Banana 3 (1min.AI)", keyName: "ONEMIN_API_KEY", credits: 103_000, create: (key) => createOneMinEditor(key, "gemini-nano-banana-3") },
  { name: "FLUX.2 pro (1min.AI)", keyName: "ONEMIN_API_KEY", credits: 45_000, create: (key) => createOneMinEditor(key, "black-forest-labs/flux-2-pro") },
  { name: "FLUX Kontext pro (1min.AI)", keyName: "ONEMIN_API_KEY", credits: 40_000, create: (key) => createOneMinEditor(key, "black-forest-labs/flux-kontext-pro") },
  { name: "FLUX.2 pro (direct)", direct: true, keyName: "BFL_API_KEY", usd: 0.05, create: (key) => createBflEditor(key, "flux-2-pro") },
  { name: "FLUX.2 klein 9B (direct)", direct: true, keyName: "BFL_API_KEY", usd: 0.02, create: (key) => createBflEditor(key, "flux-2-klein-9b") },
];

const DEFAULT_ROOM = {
  type: "other",
  fixed: ["windows, doors and built-in fixtures"],
  mustStay: [],
  finish: "",
  look: { colours: ["colours"], materials: ["materials"], light: "" },
  mood: "warm",
  style: "match my room",
  changes: [
    { title: "Flat-weave wool rug", look: "warm sand (#D9C4A3)", position: "on the floor in the centre of the room" },
    { title: "Slim brass floor lamp", look: "cream shade, about shoulder height", position: "in an empty corner" },
    { title: "Two cushions", look: "terracotta fabric (#C9735A)", position: "on the main seat or bed" },
  ],
};

const chosenPhotos = listOption("photos");
const photos = (await findPhotos()).filter((file) => !chosenPhotos || chosenPhotos.includes(file) || chosenPhotos.includes(path.basename(file)));
const only = listOption("only")?.map((name) => name.toLowerCase());
const wanted = MODELS.filter(({ direct }) => !direct || process.argv.includes("--include-flux-direct")).filter(({ name }) => !only || only.some((part) => name.toLowerCase().includes(part)));
const models = wanted.filter(({ keyName }) => process.env[keyName]);
for (const { name, keyName } of wanted) if (!process.env[keyName]) console.log(`Skipping ${name}: ${keyName} is not set.`);

if (photos.length === 0) stop(`No photos found. Put JPG, PNG or WebP photos in ${photoFolder}`);
if (models.length === 0) stop("No keys are set. Add them to web/.env.local.");

console.log(`\n${photos.length} photos x ${models.length} models = ${photos.length * models.length} paid calls:`);
const price = ({ credits = 0, usd = 0 }, count) => [credits && `up to about ${(credits * count).toLocaleString("en-US")} credits`, usd && `about $${(usd * count).toFixed(2)}`].filter(Boolean).join(" and ");
const sum = (field) => models.reduce((total, model) => total + (model[field] ?? 0), 0);
for (const model of models) console.log(`  ${model.name}: ${price(model, photos.length)}`);
console.log(`  In total: ${price({ credits: sum("credits"), usd: sum("usd") }, photos.length)}`);
if (!process.argv.includes("--yes")) stop("\nNothing was sent. To make these calls, run: npm run compare -- --yes");

const output = path.join(root, ".data", "compare", new Date().toISOString().replace(/[:.]/g, "-"));
await mkdir(output, { recursive: true });
const rooms = [];
for (const [index, photo] of photos.entries()) rooms.push(await prepareRoom(photo, `room-${index + 1}`));

// One model at a time, so a credit limit leaves out the last calls of the last model.
// The page is saved after every call, so a stopped run keeps what was paid for.
const maxCredits = Number(listOption("max-credits")?.[0] ?? Infinity);
if (!(maxCredits > 0)) stop("--max-credits must be a number, such as 425000.");
let calls = 0;
let credits = 0;
run: for (const [index, model] of models.entries()) {
  for (const room of rooms) {
    if (credits + (model.credits ?? 0) > maxCredits) {
      console.log(`${room.file}, ${model.name}: left out to stay within ${maxCredits.toLocaleString("en-US")} credits`);
      continue;
    }
    calls += 1;
    credits += model.credits ?? 0;
    const result = await editRoom(room, model, index);
    room.results.push(result);
    await savePage();
    if (calls === 1 && result.error) {
      console.log("The first call failed, so nothing else was sent.");
      break run;
    }
  }
}

for (const room of rooms) if (room.results.some(({ image }) => image)) await saveSideBySide(room);
console.log(`\n${calls} calls made, up to about ${credits.toLocaleString("en-US")} credits by the listed prices.`);
console.log(`Compare them at http://localhost:3000/dev/compare while the app is running, or open ${pathToFileURL(path.join(output, "index.html"))}`);

function listOption(name) {
  const option = process.argv.find((argument) => argument.startsWith(`--${name}=`));
  return option?.slice(name.length + 3).split(",").map((part) => part.trim()).filter(Boolean);
}

/** Photos in test-photos and in its subfolders, one level down, such as showcase-kitchen/sofa.jpg. */
async function findPhotos() {
  const entries = await readdir(photoFolder, { withFileTypes: true }).catch(() => []);
  const folders = entries.filter((entry) => entry.isDirectory()).map((entry) => entry.name);
  const groups = await Promise.all(folders.map(async (folder) => (await readdir(path.join(photoFolder, folder))).map((name) => path.join(folder, name))));
  const files = [...entries.filter((entry) => entry.isFile()).map((entry) => entry.name), ...groups.flat()];
  for (const file of files.filter((name) => /\.hei[cf]$/i.test(name))) console.log(`Skipping ${file}: save it as a JPG first.`);
  return files.filter((name) => /\.(jpe?g|png|webp)$/i.test(name)).sort();
}

async function prepareRoom(file, id) {
  const { data: photo, info } = await preparePhoto(path.join(photoFolder, file));
  await writeFile(path.join(output, `${id}-original.jpg`), photo);
  return { id, file, photo, width: info.width, height: info.height, original: `${id}-original.jpg`, instruction: buildInstruction(await readRoom(file)), results: [] };
}

async function editRoom({ id, file, photo, width, height, instruction }, { name, keyName, create }, index) {
  const started = performance.now();
  const seconds = () => Math.round((performance.now() - started) / 100) / 10;
  try {
    // One try only: asking again would be charged again.
    const { bytes, model, seed, costUsd } = await create(process.env[keyName]).edit({ photo, width, height, instruction, seed: SEED });
    const time = seconds();
    const image = `${id}-${index + 1}.${detectPhotoType(bytes) ?? "bin"}`;
    await writeFile(path.join(output, image), bytes);
    console.log(`${file}, ${name}: done in ${time} s`);
    return { name, model, image, seconds: time, seed, costUsd };
  } catch (error) {
    console.log(`${file}, ${name}: ${error.message}`);
    return { name, seconds: seconds(), error: error.message };
  }
}

async function savePage() {
  const shown = rooms.map(({ file, original, instruction, results }) => ({ file, original, instruction, results }));
  await writeFile(path.join(output, "results.json"), JSON.stringify(shown, null, 2));
  await writeFile(path.join(output, "index.html"), renderPage(shown));
}

/** One JPG for each photo: the original, then each result, two in a row. */
async function saveSideBySide({ file, photo, width, height, results }) {
  const gap = 16;
  const band = 56;
  const tiles = [{ name: "Original", input: photo }, ...results.filter(({ image }) => image).map(({ name, image }) => ({ name, input: path.join(output, image) }))];
  const layers = [];
  for (const [index, { name, input }] of tiles.entries()) {
    const left = gap + (index % 2) * (width + gap);
    const top = Math.floor(index / 2) * (height + band + gap);
    const label = `<svg width="${width}" height="${band}"><text x="0" y="38" font-family="sans-serif" font-size="28" fill="#1F2A33">${escape(name)}</text></svg>`;
    layers.push({ input: Buffer.from(label), left, top });
    layers.push({ input: await sharp(input).resize(width, height, { fit: "contain", background: "#fff" }).toBuffer(), left, top: top + band });
  }
  const rows = Math.ceil(tiles.length / 2);
  const name = `${path.parse(file).name.replace(/[^\w-]+/g, "-").replace(/-+$/, "")}-side-by-side.jpg`;
  await sharp({ create: { width: 2 * width + 3 * gap, height: rows * (height + band + gap), channels: 3, background: "#F3EDE4" } })
    .composite(layers)
    .jpeg({ quality: 90 })
    .toFile(path.join(output, name));
  console.log(`Side by side: ${path.join(output, name)}`);
}

/** Upright, about 1 megapixel (small photos are enlarged), and without location data. */
async function preparePhoto(file) {
  const upright = await sharp(file).rotate().toBuffer({ resolveWithObject: true });
  const scale = Math.sqrt(MAX_PIXELS / (upright.info.width * upright.info.height));
  return sharp(upright.data)
    .resize({ width: Math.round(upright.info.width * scale) })
    .flatten({ background: "#fff" })
    .jpeg({ quality: 90 })
    .toBuffer({ resolveWithObject: true });
}

async function readRoom(file) {
  const settings = path.join(photoFolder, path.dirname(file), `${path.parse(file).name}.json`);
  const contents = await readFile(settings, "utf8").catch(() => "{}");
  return { ...DEFAULT_ROOM, ...JSON.parse(contents) };
}

function buildInstruction({ type, fixed, mustStay, finish, look, mood, style, changes }) {
  const items = mustStay.map((name, index) => ({ id: `item-${index + 1}`, name, must_stay: true }));
  return buildEditInstruction({ room: { type, fixed, items, look }, goals: { mood, style } }, { moves: [], items: [...(finish ? [{ title: finish, look: "", position: null }] : []), ...changes] });
}

function renderPage(rooms) {
  const figure = (src, caption) => `<figure><img src="${src}" alt=""><figcaption>${caption}</figcaption></figure>`;
  const describe = ({ name, seconds, costUsd }) => `<b>${escape(name)}</b><br>${seconds} s, ${costUsd === null ? "cost not reported" : `$${costUsd.toFixed(3)}`}`;
  const room = ({ file, original, instruction, results }) => `<h2>${escape(file)}</h2><div class="row">${figure(original, "<b>Original</b>")}${results
    .map((result) => (result.image ? figure(result.image, describe(result)) : `<p><b>${escape(result.name)}</b><br>${escape(result.error)}</p>`))
    .join("")}</div><details><summary>Instruction</summary><pre>${escape(instruction)}</pre></details>`;
  return `<!doctype html><html lang="en"><meta charset="utf-8"><title>RoomCove image comparison</title><style>
body{font:16px/1.5 system-ui,sans-serif;margin:24px;background:#F3EDE4;color:#1F2A33}
.row{display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:16px}
figure{margin:0}img{display:block;width:100%;border-radius:12px}pre{white-space:pre-wrap}
</style><h1>RoomCove image comparison</h1>${rooms.map(room).join("")}</html>`;
}

function escape(text) {
  return text.replace(/[&<>"]/g, (character) => `&#${character.charCodeAt(0)};`);
}

function stop(message) {
  console.log(message);
  process.exit(0);
}
