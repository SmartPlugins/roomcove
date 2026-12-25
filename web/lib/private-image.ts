import { detectPhotoType } from "./photo.ts";

const HEADERS = {
  "Cache-Control": "private, no-store",
  "Cross-Origin-Resource-Policy": "same-origin",
  "X-Content-Type-Options": "nosniff",
  "X-Robots-Tag": "noindex",
};

/** Sends an image that only people with the room's link should see. */
export function privateImage(bytes: Uint8Array | null) {
  const type = bytes && detectPhotoType(bytes);
  if (!type) return new Response("Not found", { status: 404, headers: HEADERS });
  return new Response(new Uint8Array(bytes), { headers: { ...HEADERS, "Content-Type": `image/${type}` } });
}
