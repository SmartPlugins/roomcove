import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const web = fileURLToPath(new URL("../", import.meta.url));
const root = resolve(web, "..");
const check = process.argv.includes("--check");
// Explicit selections only. Review files, old studies and large masters stay out.
const selections = [
  ["logo.horizontal", "logo-variations/roomcove-logo-horizontal.svg", "public/brand/roomcove-logo-horizontal.svg"],
  ["logo.horizontalTagline", "logo-variations/roomcove-logo-horizontal-tagline.svg", "public/brand/roomcove-logo-horizontal-tagline.svg"],
  ["motion.brandReveal", "animation/heart-loop-v2/roomcove-brand-reveal-heart-loop.webm", "public/brand/roomcove-brand-reveal-heart-loop.webm"],
  ["motion.poster", "animation/heart-loop-v2/poster.png", "public/brand/roomcove-brand-poster.png"],
  ["motion.headerHeart", "animation/header-heart-v1/roomcove-header-heart.webm", "public/brand/roomcove-header-heart.webm"],
  ["hero.desktop", "hero/roomcove-hero-desktop.webp", "public/brand/roomcove-hero-desktop.webp"],
  ["hero.mobile", "hero/roomcove-hero-mobile.webp", "public/brand/roomcove-hero-mobile.webp"],
  ["state.empty", "results/roomcove-results-empty.webp", "public/brand/roomcove-results-empty.webp"],
  ["state.saved", "results/roomcove-plan-saved.webp", "public/brand/roomcove-plan-saved.webp"],
  ["icon.favicon", "icons/favicon.ico", "app/favicon.ico"],
  ["icon.apple", "icons/apple-touch-icon.png", "app/apple-icon.png"],
  ["icon.192", "icons/icon-192.png", "app/icon1.png"],
  ["icon.512", "icons/icon-512.png", "app/icon2.png"],
];
const records = [];
let mismatches = 0;

// Read every source before writing anything, so a missing export fails early.
const assets = await Promise.all(selections.map(async ([id, source, destination]) => ({
  id, source: `asset-briefs/outputs/${source}`, destination,
  bytes: await readFile(resolve(root, "asset-briefs/outputs", source)),
})));

for (const { id, source, destination, bytes } of assets) {
  const target = resolve(web, destination);
  const current = await readFile(target).catch((error) => {
    if (error.code === "ENOENT") return null;
    throw error;
  });
  const matches = current?.equals(bytes) ?? false;
  if (!matches) {
    if (check) mismatches++;
    else {
      await mkdir(dirname(target), { recursive: true });
      await writeFile(target, bytes);
    }
  }
  records.push({ id, source, destination, bytes: bytes.length,
    sha256: createHash("sha256").update(bytes).digest("hex") });
  console.log(`${matches ? "OK" : check ? "STALE" : "SYNCED"} ${destination}`);
}

const manifestPath = resolve(web, "public/brand/assets-manifest.json");
const manifest = JSON.stringify({ assets: records }, null, 2) + "\n";
if (check) {
  const current = await readFile(manifestPath, "utf8").catch((error) => {
    if (error.code === "ENOENT") return "";
    throw error;
  });
  if (current !== manifest) { console.error("STALE assets-manifest.json"); mismatches++; }
  if (mismatches) process.exitCode = 1;
} else {
  await mkdir(dirname(manifestPath), { recursive: true });
  await writeFile(manifestPath, manifest);
}
