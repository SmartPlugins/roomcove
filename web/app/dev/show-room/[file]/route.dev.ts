// Serves the images of unpublished Show Room examples. Development only: see next.config.ts.

import { readFile } from "node:fs/promises";
import path from "node:path";

export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const contents = /^[\w-]+\.webp$/.test(file) && (await readFile(path.join(process.cwd(), ".data", "show-room", file)).catch(() => null));
  if (!contents) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(contents), { headers: { "Content-Type": "image/webp", "Cache-Control": "no-store" } });
}
