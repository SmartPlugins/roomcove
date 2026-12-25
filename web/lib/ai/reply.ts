// Checks shared by every JSON reply from an AI model.

import { isRecord } from "../room.ts";

export { isRecord };

export type Checked<T> = { ok: true; value: T } | { ok: false; problems: string[] };

const MAX_LIST = 30;
const MAX_TEXT = 200;

/** Collects every problem, so the model can be told about all of them at once. */
export function replyChecks() {
  const problems: string[] = [];
  return {
    problems,

    text(value: unknown, field: string) {
      if (typeof value === "string" && value.trim() && value.length <= MAX_TEXT) return value.trim();
      problems.push(`${field} must be text of 1 to ${MAX_TEXT} characters.`);
      return "";
    },

    list<T>(value: unknown, field: string, read: (item: unknown, field: string) => T, max = MAX_LIST): T[] {
      if (Array.isArray(value) && value.length <= max) return value.map((item, index) => read(item, `${field}[${index}]`));
      problems.push(`${field} must be a list of up to ${max}.`);
      return [];
    },

    amount(value: unknown, field: string, min = 0) {
      if (typeof value === "number" && value >= min && value <= 1_000_000) return value;
      problems.push(`${field} must be a number from ${min} to 1000000.`);
      return 0;
    },
  };
}

/** Models sometimes wrap JSON in a code block or a sentence. */
export function readJson(reply: string) {
  try {
    const value: unknown = JSON.parse(reply.slice(reply.indexOf("{"), reply.lastIndexOf("}") + 1));
    return isRecord(value) ? value : null;
  } catch {
    return null;
  }
}
