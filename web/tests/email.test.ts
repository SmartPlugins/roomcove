import assert from "node:assert/strict";
import { test } from "node:test";
import { checkEmailRequest, emailPayload, emailSettings } from "../lib/email.ts";
import type { Room } from "../lib/room.ts";

const room = {
  id: "abc",
  design: {
    sample: false,
    brief: { version: 1, budget_usd: 500 } as never,
    options: [{ id: "quick", summary: "Fresh paint", items: [], moves: [{ text: "Paint the walls" }] }] as never,
    redesign: { optionId: "quick", kept: [], model: "n8n", seed: null, instruction: "", costUsd: null, createdAt: "2026-01-01T00:00:00Z" },
  },
} as unknown as Room;

const pictures = { before: new Uint8Array([0xff, 0xd8, 1]), after: new Uint8Array([0x89, 0x50, 0x4e, 0x47]) };

// --- Settings ---

test("the email webhook is off unless it is a secure address", () => {
  assert.equal(emailSettings({}), null);
  assert.equal(emailSettings({ N8N_EMAIL_WEBHOOK_URL: "http://n8n.example.test/webhook/mail" }), null);
  assert.equal(emailSettings({ N8N_EMAIL_WEBHOOK_URL: "https://n8n.example.test/webhook/mail", N8N_WEBHOOK_SECRET: " k " })?.secret, "k");
});

// --- Checks ---

test("a name and a valid email are needed", () => {
  assert.deepEqual(checkEmailRequest({}), { ok: false, errors: { name: "Add your name.", email: "Add the email address to send to." } });
  assert.equal(checkEmailRequest({ name: "Sam", email: "not-an-email" }).ok, false);
  assert.equal(checkEmailRequest({ name: "x".repeat(81), email: "a@b.co" }).ok, false);
});

test("the trimmed values are kept, and the brief is only on when it is true", () => {
  assert.deepEqual(checkEmailRequest({ name: " Sam ", email: " sam@example.test ", includeBrief: true }), {
    ok: true,
    value: { name: "Sam", email: "sam@example.test", includeBrief: true },
  });
  const plain = checkEmailRequest({ name: "Sam", email: "sam@example.test", includeBrief: "yes" });
  assert.equal(plain.ok && plain.value.includeBrief, false);
});

// --- Payload ---

test("the payload has both pictures and leaves the brief out unless asked for", () => {
  const request = { name: "Sam", email: "sam@example.test", includeBrief: false };
  const payload = emailPayload(room, request, pictures);

  assert.deepEqual(
    payload.images.map(({ name, type }) => [name, type]),
    [
      ["before.jpg", "image/jpeg"],
      ["after.jpg", "image/png"],
    ],
  );
  assert.equal(payload.brief, null);
  assert.equal(payload.option?.name, "Quick refresh");
  assert.equal(payload.option?.summary, "Fresh paint");
  assert.ok(Array.isArray(payload.option?.changes) && payload.option.changes.length > 0, "the changes are listed");
  assert.equal(typeof payload.option?.total, "string", "the total is shown");

  const withBrief = emailPayload(room, { ...request, includeBrief: true }, pictures);
  assert.deepEqual(withBrief.brief, room.design?.brief);
});

test("the secret never goes into the payload", () => {
  const body = JSON.stringify(emailPayload(room, { name: "Sam", email: "sam@example.test", includeBrief: true }, pictures));
  assert.equal(body.includes("s3cret"), false);
});
