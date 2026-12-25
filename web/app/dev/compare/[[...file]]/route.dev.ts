// Shows the pages made by `npm run compare`. Development only: see next.config.ts.

import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

const FOLDER = path.join(process.cwd(), ".data", "compare");
const TYPES: Record<string, string> = { html: "text/html; charset=utf-8", jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp" };

export async function GET(request: Request, { params }: { params: Promise<{ file?: string[] }> }) {
  const { file } = await params;
  if (!file) {
    const runs = await readdir(FOLDER).catch(() => []);
    const latest = runs.sort().at(-1);
    if (!latest) return new Response("No comparisons yet. Run: npm run compare", { status: 404 });
    return Response.redirect(new URL(`/dev/compare/${latest}/index.html`, request.url));
  }

  const [run, name, ...rest] = file;
  const type = TYPES[name?.match(/^[\w-]+\.(\w+)$/)?.[1] ?? ""];
  if (rest.length > 0 || !type || !/^[\w-]+$/.test(run)) return new Response("Not found", { status: 404 });
  const contents = await readFile(path.join(FOLDER, run, name)).catch(() => null);
  if (!contents) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(contents), { headers: { "Content-Type": type, "Cache-Control": "no-store" } });
}
