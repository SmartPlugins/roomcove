import assert from "node:assert/strict";
import { test } from "node:test";
import { createN8nBriefReader, n8nBriefSettings } from "../lib/ai/n8n-brief.ts";
import { AiError } from "../lib/ai/types.ts";
import { validateAnswers, type Answers } from "../lib/room.ts";
import { fakeNetwork } from "./network.ts";

const photo = new Uint8Array([1, 2, 3]);
const settings = { url: "https://n8n.example.test/webhook/room-brief", secret: "s3cret-value" };

const checked = validateAnswers({
  budgetUsd: 500,
  mood: "warm",
  ideas: "cosier",
  mustStay: ["grey sofa"],
  units: "m",
  walls: [{ name: "Wall A", length: 4 }],
  ceilingHeight: 2.5,
});
assert.ok(checked.ok);
const answers: Answers = checked.answers;

const brief = {
  type: "living room",
  fixed: ["window on the left"],
  items: [{ name: "grey three-seat sofa", must_stay: "grey sofa" }],
  look: { colours: ["white"], materials: ["oak"], light: "daylight from the left" },
  avoid: [],
  assumptions: [],
};

test("the brief webhook needs https, or http only for a local n8n", () => {
  assert.equal(n8nBriefSettings({}), null);
  assert.equal(n8nBriefSettings({ N8N_BRIEF_WEBHOOK_URL: "http://n8n.example.test/webhook/room-brief" }), null);
  assert.equal(n8nBriefSettings({ N8N_BRIEF_WEBHOOK_URL: "http://localhost:5678/webhook/room-brief" })?.url, "http://localhost:5678/webhook/room-brief");
  assert.equal(n8nBriefSettings({ N8N_BRIEF_WEBHOOK_URL: "https://n8n.example.test/webhook/room-brief", N8N_WEBHOOK_SECRET: " k " })?.secret, "k");
});

test("the reader sends the photo and only the answers the workflow uses, then returns the checked brief", async () => {
  const { network, calls } = fakeNetwork([{ brief }]);
  const result = await createN8nBriefReader(settings, network).read(photo, answers);

  assert.equal(result.room.type, "living room");
  assert.equal(result.budget_usd, 500);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, settings.url);
  assert.equal(calls[0].headers.get("X-Webhook-Secret"), "s3cret-value");
  const body = calls[0].body as { photo: string; answers: Record<string, unknown> };
  assert.equal(body.photo, Buffer.from(photo).toString("base64"));
  assert.deepEqual(Object.keys(body.answers).sort(), ["ideas", "mood", "mustStay", "roomType", "style"]);
  assert.equal("budgetUsd" in body.answers, false);
});

test("a photo that is not an indoor room is refused with its own reason, and a reply without the answer is still checked", async () => {
  const tree = { ...brief, is_room: false };
  await assert.rejects(createN8nBriefReader(settings, fakeNetwork([{ brief: tree }]).network).read(photo, answers), (error: Error) => error instanceof AiError && error.reason === "not_room");
  // An older workflow reply has no is_room, so it goes through the normal checks, which pass here.
  const result = await createN8nBriefReader(settings, fakeNetwork([{ brief }]).network).read(photo, answers);
  assert.equal(result.room.type, "living room");
});

test("a reply without a brief, or with one the app can't use, is refused", async () => {
  await assert.rejects(createN8nBriefReader(settings, fakeNetwork([{}]).network).read(photo, answers), AiError);
  await assert.rejects(createN8nBriefReader(settings, fakeNetwork([{ brief: { type: "castle" } }]).network).read(photo, answers), AiError);
});
