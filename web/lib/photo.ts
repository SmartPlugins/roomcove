// Photo checks that read the file's own bytes, never its name or stated type.

export const MAX_PHOTO_BYTES = 4_000_000; // Vercel refuses request bodies over 4.5 MB.
export const MAX_PHOTO_SIDE = 1600;

export type PhotoType = "jpeg" | "png" | "webp" | "heic";

export function detectPhotoType(bytes: Uint8Array): PhotoType | null {
  const ascii = (from: number, to: number) => String.fromCharCode(...bytes.subarray(from, to));
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "jpeg";
  if (ascii(0, 8) === "\x89PNG\r\n\x1a\n") return "png";
  if (ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP") return "webp";
  if (ascii(4, 8) === "ftyp" && /heic|heix|heim|heis|hevc|hevx|mif1|msf1/.test(ascii(8, 32))) return "heic";
  return null;
}

export type CleanPhoto = { bytes: Uint8Array; width: number; height: number };

/**
 * Checks that the bytes are a JPEG of a size we accept, and returns a copy
 * without its metadata (camera details, location, captions and comments).
 * The browser already re-encodes photos, but the server does not rely on that.
 * Returns null if the file is not a usable JPEG.
 */
export function cleanJpeg(input: Uint8Array): CleanPhoto | null {
  if (detectPhotoType(input) !== "jpeg") return null;
  const kept: Uint8Array[] = [input.subarray(0, 2)];
  let size: { width: number; height: number } | null = null;
  let at = 2;

  while (at + 4 <= input.length) {
    if (input[at] !== 0xff) return null;
    const marker = input[at + 1];
    if (marker === 0xff) {
      at += 1; // Padding between segments.
      continue;
    }
    const length = (input[at + 2] << 8) | input[at + 3];
    const end = at + 2 + length;
    if (length < 2 || end > input.length) return null;

    const isFrame = marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker);
    if (isFrame) {
      if (length < 8) return null;
      size = { height: (input[at + 5] << 8) | input[at + 6], width: (input[at + 7] << 8) | input[at + 8] };
    }

    if (marker === 0xda) {
      const imageEnd = findImageEnd(input, end);
      if (!size || !imageEnd || !size.width || !size.height) return null;
      if (Math.max(size.width, size.height) > MAX_PHOTO_SIDE) return null;
      kept.push(input.subarray(at, imageEnd));
      return { bytes: join(kept), ...size };
    }

    if (!isMetadata(marker, input.subarray(at + 4, end))) kept.push(input.subarray(at, end));
    at = end;
  }
  return null;
}

/** True for application and comment blocks, except the few needed to draw the picture. */
function isMetadata(marker: number, content: Uint8Array) {
  if (marker === 0xfe) return true;
  if (marker < 0xe0 || marker > 0xef) return false;
  const isColourProfile = marker === 0xe2 && String.fromCharCode(...content.subarray(0, 11)) === "ICC_PROFILE";
  const isJfif = marker === 0xe0 && String.fromCharCode(...content.subarray(0, 4)) === "JFIF";
  const isAdobeColour = marker === 0xee;
  return !(isColourProfile || isJfif || isAdobeColour);
}

/** The position just after the first end-of-image marker, so nothing hidden after the picture is kept. */
function findImageEnd(input: Uint8Array, from: number) {
  for (let i = from; i + 1 < input.length; i++) {
    if (input[i] === 0xff && input[i + 1] === 0xd9) return i + 2;
  }
  return null;
}

function join(parts: Uint8Array[]) {
  const output = new Uint8Array(parts.reduce((total, part) => total + part.length, 0));
  let at = 0;
  for (const part of parts) {
    output.set(part, at);
    at += part.length;
  }
  return output;
}
