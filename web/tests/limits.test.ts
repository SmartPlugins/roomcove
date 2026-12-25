import assert from "node:assert/strict";
import { mkdtemp } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import { clientIp, ipLimitRefusal } from "../lib/ip-limit.ts";
import { dailyLimits, networkLimits } from "../lib/settings.ts";

const request = (headers: Record<string, string>) => new Request("https://roomcove.test/api", { headers });

test("clientIp uses the address the proxy added last", () => {
  assert.equal(clientIp(request({ "x-forwarded-for": "10.0.0.9, 203.0.113.7" })), "203.0.113.7");
  assert.equal(clientIp(request({ "x-real-ip": "198.51.100.2" })), "198.51.100.2");
  assert.equal(clientIp(request({})), "unknown");
});

test("ipLimitRefusal allows up to the limit, then refuses, separately per network and per day", async () => {
  const file = path.join(await mkdtemp(path.join(os.tmpdir(), "ip-limit-")), "ip-usage.json");
  let now = Date.UTC(2026, 0, 1, 12);
  const clock = () => now;
  const limits = { rooms: 2, image: 1, text: 1 };
  const from = (ip: string) => request({ "x-forwarded-for": ip });

  assert.equal(await ipLimitRefusal(from("203.0.113.7"), "rooms", file, clock, limits), null);
  assert.equal(await ipLimitRefusal(from("203.0.113.7"), "rooms", file, clock, limits), null);
  const refused = await ipLimitRefusal(from("203.0.113.7"), "rooms", file, clock, limits);
  assert.equal(refused?.status, 429);
  assert.match(await refused!.text(), /today's limit/);

  assert.equal(await ipLimitRefusal(from("198.51.100.2"), "rooms", file, clock, limits), null);
  assert.equal(await ipLimitRefusal(from("203.0.113.7"), "image", file, clock, limits), null);
  assert.equal((await ipLimitRefusal(from("203.0.113.7"), "image", file, clock, limits))?.status, 429);

  now += 86_400_000;
  assert.equal(await ipLimitRefusal(from("203.0.113.7"), "rooms", file, clock, limits), null);
});

test("the network limits come from environment variables, with defaults", () => {
  assert.deepEqual(networkLimits({}), { rooms: 10, image: 10, text: 40 });
  assert.deepEqual(networkLimits({ ROOMCOVE_IP_ROOMS_PER_DAY: "3", ROOMCOVE_IP_IMAGES_PER_DAY: " 0 ", ROOMCOVE_IP_TEXT_PER_DAY: "" }), { rooms: 3, image: 0, text: 40 });
});

test("the daily caps come from environment variables, with defaults", () => {
  assert.deepEqual(dailyLimits({}), { image: { perVisitor: 5, wholeApp: 20 }, text: { perVisitor: 20, wholeApp: 80 } });
  assert.deepEqual(dailyLimits({ ROOMCOVE_DAILY_IMAGE_TOTAL: "50", ROOMCOVE_DAILY_TEXT_PER_VISITOR: "7" }), {
    image: { perVisitor: 5, wholeApp: 50 },
    text: { perVisitor: 7, wholeApp: 80 },
  });
});

test("a limit that is not a whole number stops the app with the variable's name", () => {
  assert.throws(() => networkLimits({ ROOMCOVE_IP_ROOMS_PER_DAY: "ten" }), /ROOMCOVE_IP_ROOMS_PER_DAY must be a whole number/);
  assert.throws(() => dailyLimits({ ROOMCOVE_DAILY_IMAGE_TOTAL: "-1" }), /ROOMCOVE_DAILY_IMAGE_TOTAL/);
});
