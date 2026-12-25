// Limits how many requests one network can make each day, set by ROOMCOVE_IP_* variables. The visitor cookie is easy to clear,
// so paid routes also count by network address. Addresses are stored as hashes, not as plain IPs.

import { createHash, randomBytes } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { exclusive } from "./exclusive.ts";
import { type NetworkBucket, networkLimits } from "./settings.ts";
import { dataFolder } from "./storage.ts";

type Ledger = { day: string; counts: Record<string, number> };

/**
 * The address the request came from. The proxy adds the real address last to x-forwarded-for,
 * so the last entry is used, since a visitor can write the first ones.
 */
export function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",").at(-1)?.trim();
  if (forwarded) return forwarded;
  return request.headers.get("x-real-ip")?.trim() || "unknown";
}

/** Null when the request may go on. Otherwise the 429 response to send back. Each call counts one request. */
export async function ipLimitRefusal(
  request: Request,
  bucket: NetworkBucket,
  file: string = path.join(dataFolder(), "ip-usage.json"),
  now: () => number = () => Date.now(),
  limits: Record<NetworkBucket, number> = networkLimits(),
): Promise<Response | null> {
  const day = new Date(now()).toISOString().slice(0, 10);
  const key = `${bucket}:${hashed(clientIp(request), day)}`;

  const allowed = await exclusive(file, async () => {
    const saved = await readLedger(file);
    const ledger: Ledger = saved?.day === day ? saved : { day, counts: {} };
    const count = ledger.counts[key] ?? 0;
    if (count >= limits[bucket]) return false;

    ledger.counts[key] = count + 1;
    await mkdir(path.dirname(file), { recursive: true });
    const temporary = `${file}.${randomBytes(4).toString("hex")}.tmp`;
    await writeFile(temporary, JSON.stringify(ledger));
    await rename(temporary, file);
    return true;
  });
  if (allowed) return null;
  return Response.json(
    { errors: { form: "This network has reached today's limit. Try again tomorrow." } },
    { status: 429, headers: { "Cache-Control": "no-store" } },
  );
}

/** Hashed with the day, so the same network gets a different key each day. */
function hashed(ip: string, day: string) {
  return createHash("sha256").update(`${day}:${ip}`).digest("hex").slice(0, 32);
}

async function readLedger(file: string): Promise<Ledger | null> {
  try {
    return JSON.parse(await readFile(file, "utf8")) as Ledger;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw error;
  }
}
