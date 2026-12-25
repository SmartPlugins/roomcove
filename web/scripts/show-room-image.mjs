// Makes a Show Room image from a photo or an AI result: web-sized, WebP, and
// without location data or other hidden details. The original is not touched.
//
//   npm run show-room-image -- test-photos/kitchen.jpg kitchen-before
//
// It saves to .data/show-room. To publish an example, move its images from there to
// public/show-room and set `published: true` in lib/show-room.ts.

import { mkdir } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const [source, name] = process.argv.slice(2);
if (!source || !/^[a-z0-9-]+-(before|after)$/.test(name ?? "")) {
  console.log("Usage: npm run show-room-image -- <photo> <example id>-before (or -after)");
  process.exit(1);
}

const folder = path.join(import.meta.dirname, "..", ".data", "show-room");
await mkdir(folder, { recursive: true });
const file = path.join(folder, `${name}.webp`);
const { width, height } = await sharp(source).rotate().resize({ width: 1280, height: 1280, fit: "inside", withoutEnlargement: true }).webp({ quality: 82 }).toFile(file);
console.log(`${file}: ${width} x ${height}`);
