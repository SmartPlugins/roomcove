// Turns a chosen photo into an upright JPEG that is small enough to upload.
// Runs in the browser. Drawing the photo again leaves its metadata behind,
// including where it was taken.

import { detectPhotoType, MAX_PHOTO_BYTES, MAX_PHOTO_SIDE } from "./photo";

const MAX_ORIGINAL_BYTES = 50_000_000;
const QUALITIES = [0.88, 0.75, 0.6];

/** An error whose message can be shown to the visitor. */
export class PhotoError extends Error {}

export async function preparePhoto(file: File): Promise<Blob> {
  if (file.size > MAX_ORIGINAL_BYTES) throw new PhotoError("This photo is over 50 MB. Choose a smaller one.");
  const type = detectPhotoType(new Uint8Array(await file.slice(0, 32).arrayBuffer()));
  if (!type) throw new PhotoError("This file isn't a photo we can use. Choose a JPG, PNG, WebP or HEIC.");

  const image = await decode(file, type === "heic");
  try {
    return await toSmallJpeg(image);
  } finally {
    image.close();
  }
}

async function decode(file: File, isHeic: boolean) {
  try {
    // Turns the photo the right way up, using the orientation the camera saved.
    return await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    if (!isHeic) throw new PhotoError("We couldn't open this photo. Try another one.");
  }
  try {
    // Only some browsers open HEIC, so the converter loads when it is needed.
    const { heicTo } = await import("heic-to/next");
    return await heicTo({ blob: file, type: "bitmap" });
  } catch {
    throw new PhotoError("We couldn't open this HEIC photo. Try a JPG instead.");
  }
}

async function toSmallJpeg(image: ImageBitmap) {
  const scale = Math.min(1, MAX_PHOTO_SIDE / Math.max(image.width, image.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(image.width * scale));
  canvas.height = Math.max(1, Math.round(image.height * scale));

  const context = canvas.getContext("2d");
  if (!context) throw new PhotoError("Your browser couldn't prepare this photo. Try another browser.");
  context.fillStyle = "#fff"; // Shows through transparent areas, since a JPEG has none.
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.imageSmoothingQuality = "high";
  context.drawImage(image, 0, 0, canvas.width, canvas.height);

  for (const quality of QUALITIES) {
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", quality));
    if (blob && blob.size <= MAX_PHOTO_BYTES) return blob;
  }
  throw new PhotoError("We couldn't make this photo small enough. Try another one.");
}
