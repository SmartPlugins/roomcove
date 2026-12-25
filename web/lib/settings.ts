// The settings to change when testing or launching.

import type { BflModel } from "./ai/bfl.ts";
import type { OneMinEditorModel } from "./ai/one-min.ts";

/**
 * The model that makes the redesigned image. Nano Banana 3 did best in docs/tech/image-model-test.md.
 * To use another, change `model` to "black-forest-labs/flux-2-pro" or "black-forest-labs/flux-kontext-pro".
 * "bfl" is FLUX direct, which needs credits at Black Forest Labs.
 */
export const IMAGE_MODEL: { provider: "bfl"; model: BflModel } | { provider: "1min"; model: OneMinEditorModel } = { provider: "1min", model: "gemini-nano-banana-3" };

export type PaidStep = "image" | "text";
export type Limit = { perVisitor: number; wholeApp: number };
type Env = Record<string, string | undefined>;

/**
 * Daily caps on paid AI steps. Each one can be changed with an environment variable (see web/.env.example).
 * Days change at midnight UTC. Restart the server after changing a variable.
 */
export function dailyLimits(env: Env = process.env): Record<PaidStep, Limit> {
  return {
    /** Redesigned images. */
    image: {
      perVisitor: wholeNumber(env, "ROOMCOVE_DAILY_IMAGE_PER_VISITOR", 5),
      wholeApp: wholeNumber(env, "ROOMCOVE_DAILY_IMAGE_TOTAL", 20),
    },
    /** Room briefs and sets of options, which cost far less than images. */
    text: {
      perVisitor: wholeNumber(env, "ROOMCOVE_DAILY_TEXT_PER_VISITOR", 20),
      wholeApp: wholeNumber(env, "ROOMCOVE_DAILY_TEXT_TOTAL", 80),
    },
  };
}

export const DAILY_LIMITS = dailyLimits();

/** Requests one network address may make each day, by kind. Counted even when the request fails. */
export type NetworkBucket = "rooms" | "image" | "text";

export function networkLimits(env: Env = process.env): Record<NetworkBucket, number> {
  return {
    rooms: wholeNumber(env, "ROOMCOVE_IP_ROOMS_PER_DAY", 10),
    image: wholeNumber(env, "ROOMCOVE_IP_IMAGES_PER_DAY", 10),
    text: wholeNumber(env, "ROOMCOVE_IP_TEXT_PER_DAY", 40),
  };
}

/** Reads a whole number from the environment. Empty or unset uses the fallback. Anything else is an error, so a typo is not ignored. */
function wholeNumber(env: Env, name: string, fallback: number): number {
  const value = env[name]?.trim();
  if (!value) return fallback;
  if (!/^\d+$/.test(value)) throw new Error(`${name} must be a whole number, such as ${fallback}. It is set to "${value}".`);
  return Number(value);
}
