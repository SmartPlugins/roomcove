import assert from "node:assert/strict";
import { test } from "node:test";
import { createN8nEditor, n8nSettings } from "../lib/ai/n8n.ts";
import { AiError } from "../lib/ai/types.ts";
import { fakeNetwork } from "./network.ts";

const photo = new Uint8Array([1, 2, 3]);
const request = { photo, width: 1600, height: 1200, instruction: "Edit image 1", seed: 42 };
const settings = { url: "https://n8n.example.test/webhook/room-image", secret: "s3cret-value" };

// --- Settings ---

test("the webhook needs https, or http only for a local n8n", () => {
  assert.equal(n8nSettings({}), null);
  assert.equal(n8nSettings({ N8N_REDESIGN_WEBHOOK_URL: "" }), null);
  assert.equal(n8nSettings({ N8N_REDESIGN_WEBHOOK_URL: "not a url" }), null);
  assert.equal(n8nSettings({ N8N_REDESIGN_WEBHOOK_URL: "http://n8n.example.test/webhook/x" }), null);
  assert.equal(n8nSettings({ N8N_REDESIGN_WEBHOOK_URL: "http://localhost:5678/webhook/x" })?.url, "http://localhost:5678/webhook/x");
  assert.equal(n8nSettings({ N8N_REDESIGN_WEBHOOK_URL: "https://n8n.example.test/webhook/x" })?.secret, null);
  assert.equal(n8nSettings({ N8N_REDESIGN_WEBHOOK_URL: "https://n8n.example.test/webhook/x", N8N_WEBHOOK_SECRET: " k " })?.secret, "k");
});

// --- Request ---

test("the photo, instruction, brief and secret go to the webhook", async () => {
  const brief = { version: 1 } as never;
  const { network, calls } = fakeNetwork([{ image: Buffer.from([9, 8, 7]).toString("base64") }]);
  await createN8nEditor(settings, network).edit({ ...request, brief });

  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, settings.url);
  assert.equal(calls[0].method, "POST");
  assert.equal(calls[0].headers.get("X-Webhook-Secret"), "s3cret-value");
  assert.deepEqual(calls[0].body, {
    photo: Buffer.from(photo).toString("base64"),
    width: 1600,
    height: 1200,
    instruction: "Edit image 1",
    seed: 42,
    brief,
  });
});

test("no secret header is sent when none is set", async () => {
  const { network, calls } = fakeNetwork([{ image: Buffer.from([1]).toString("base64") }]);
  await createN8nEditor({ url: settings.url, secret: null }, network).edit(request);
  assert.equal(calls[0].headers.get("X-Webhook-Secret"), null);
});

// --- Reply ---

test("a base64 image in the reply becomes the redesign, with the model and cost it reports", async () => {
  const { network } = fakeNetwork([{ image: Buffer.from([9, 8, 7]).toString("base64"), model: "gemini-x", seed: 7, costUsd: 0.04 }]);
  const edited = await createN8nEditor(settings, network).edit(request);
  assert.deepEqual([...edited.bytes], [9, 8, 7]);
  assert.equal(edited.model, "gemini-x");
  assert.equal(edited.seed, 7);
  assert.equal(edited.costUsd, 0.04);
});

test("without a model or seed in the reply, the request's seed is kept and the model is n8n", async () => {
  const { network } = fakeNetwork([{ image: Buffer.from([1]).toString("base64") }]);
  const edited = await createN8nEditor(settings, network).edit(request);
  assert.equal(edited.model, "n8n");
  assert.equal(edited.seed, 42);
  assert.equal(edited.costUsd, null);
});

test("a reply with no image is refused", async () => {
  for (const reply of [{}, { image: "" }, { image: 5 }]) {
    const { network } = fakeNetwork([reply]);
    await assert.rejects(createN8nEditor(settings, network).edit(request), AiError);
  }
});

test("a refused request is reported without the webhook address or secret", async () => {
  const { network } = fakeNetwork([500]);
  await assert.rejects(createN8nEditor(settings, network).edit(request), (error: unknown) => {
    assert.ok(error instanceof AiError);
    assert.ok(!error.message.includes("s3cret-value"));
    assert.ok(!error.message.includes("n8n.example.test"));
    return true;
  });
});
