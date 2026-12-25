// Counts paid AI steps, and allows one at a time for each room.

import { randomBytes } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { exclusive } from "./exclusive.ts";
import { DAILY_LIMITS, type PaidStep } from "./settings.ts";

/** Longer than any AI step can take. After this, a step cut off by a restart no longer blocks its room. */
const STUCK_AFTER_MS = 15 * 60_000;
const WHOLE_APP = "app";

type Ledger = { day: string; counts: Record<string, number>; running: Record<string, number> };

export type Refusal = "busy" | "visitor" | "app";
export type Started = { ok: true; /** Call this once. A failed step is not counted. */ finish: (succeeded: boolean) => Promise<void> } | { ok: false; reason: Refusal };

export interface Usage {
  /** Counts the step before it runs, so requests at the same moment can't pass the limit together. */
  start(roomId: string, visitorId: string, step: PaidStep): Promise<Started>;
}

export function createDiskUsage(file: string, limits = DAILY_LIMITS, now = () => Date.now()): Usage {
  const change = <T>(work: (ledger: Ledger) => T) =>
    exclusive(file, async () => {
      const day = new Date(now()).toISOString().slice(0, 10);
      const saved = await readLedger(file);
      const ledger: Ledger = { day, counts: saved?.day === day ? saved.counts : {}, running: saved?.running ?? {} };
      const result = work(ledger);
      await mkdir(path.dirname(file), { recursive: true });
      const temporary = `${file}.${randomBytes(4).toString("hex")}.tmp`;
      await writeFile(temporary, JSON.stringify(ledger));
      await rename(temporary, file);
      return result;
    });

  return {
    start: (roomId, visitorId, step) =>
      change<Started>(({ day, counts, running }) => {
        const startedAt = now();
        if (startedAt - (running[roomId] ?? -Infinity) < STUCK_AFTER_MS) return { ok: false, reason: "busy" };
        const mine = `${step}:${visitorId}`;
        const everyone = `${step}:${WHOLE_APP}`;
        if ((counts[mine] ?? 0) >= limits[step].perVisitor) return { ok: false, reason: "visitor" };
        if ((counts[everyone] ?? 0) >= limits[step].wholeApp) return { ok: false, reason: "app" };

        for (const key of [mine, everyone]) counts[key] = (counts[key] ?? 0) + 1;
        running[roomId] = startedAt;
        return {
          ok: true,
          finish: (succeeded) =>
            change((ledger) => {
              if (ledger.running[roomId] === startedAt) delete ledger.running[roomId];
              // A step that started yesterday was counted yesterday.
              if (!succeeded && ledger.day === day) for (const key of [mine, everyone]) ledger.counts[key] -= 1;
            }),
        };
      }),
  };
}

async function readLedger(file: string): Promise<Ledger | null> {
  try {
    return JSON.parse(await readFile(file, "utf8")) as Ledger;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw error;
  }
}
