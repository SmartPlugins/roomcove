import assert from "node:assert/strict";
import { test } from "node:test";
import { parseBrief } from "../lib/ai/brief.ts";
import { createN8nAsker, createN8nExtractor, createN8nWriter, n8nAskSettings } from "../lib/ai/n8n-ask.ts";
import { optionsPrompt, parseOptions } from "../lib/ai/options.ts";
import { AiError } from "../lib/ai/types.ts";
import { validateAnswers, type Answers } from "../lib/room.ts";
import { fakeNetwork } from "./network.ts";

const photo = new Uint8Array([1, 2, 3]);

const checked = validateAnswers({
  budgetUsd: 500,
  mood: "warm",
  ideas: "cosier",
  mustStay: ["grey sofa", "piano"],
  units: "m",
  walls: [{ name: "Wall A", length: 4 }, { name: "Wall B", length: null }],
  ceilingHeight: 2.5,
});
assert.ok(checked.ok);
const answers: Answers = checked.answers;

const description = {
  type: "living room",
  fixed: ["window on the left"],
  items: [{ name: "grey three-seat sofa", must_stay: "grey sofa" }, { name: "lamp", must_stay: null }],
  look: { colours: ["white"], materials: ["oak"], light: "daylight from the left" },
  avoid: [],
  assumptions: [],
  budget_usd: 9999,
  walls: [{ name: "Invented", length_in: 1 }],
};

// --- Room brief ---

test("the budget, sizes and what must stay come from the form, not the AI", () => {
  const result = parseBrief("```json\n" + JSON.stringify(description) + "\n```", answers);
  assert.ok(result.ok);
  const brief = result.value;
  assert.equal(brief.budget_usd, 500);
  assert.deepEqual(brief.walls, [{ name: "Wall A", length_in: 157 }]);
  assert.equal(brief.ceiling_in, 98);
  assert.deepEqual(brief.room.items.map(({ name, must_stay }) => [name, must_stay]), [["grey three-seat sofa", true], ["lamp", false], ["piano", true]]);
  assert.ok(brief.assumptions.some((line) => line.includes("piano")));
  assert.ok(brief.assumptions.includes("This is a living room."));
});

test("replies with missing or wrong fields are refused", () => {
  for (const reply of ["", "Sorry, I can't.", "[]", "{}", JSON.stringify({ ...description, fixed: "window" }), JSON.stringify({ ...description, type: "castle" }), JSON.stringify({ ...description, items: [{ name: 5 }] })]) {
    assert.equal(parseBrief(reply, answers).ok, false, reply.slice(0, 40));
  }
});

// --- Options (parsing) ---

const parsed = parseBrief(JSON.stringify(description), answers);
assert.ok(parsed.ok);
const brief = parsed.value;
const lamp = { title: "Lamp", reason: "Light", look: "brass", position: "by the sofa", cost_usd: 60, replaces: null, wall: "Wall A", width_in: 12, why: "asked" };
const optionsReply = (item: object = lamp) => ({ options: ["quick", "balanced", "full"].map((id) => ({ id, summary: "s", moves: [{ item_id: "item-1", to: "by the wall", reason: "space" }], items: [item] })) });

test("the option prompt carries the brief's avoid list and says never to plan those ideas", () => {
  const prompt = optionsPrompt({ ...brief, goals: { ...brief.goals, avoid: ["swimming pool in the living room: needs plumbing and drainage"] } });
  assert.match(prompt, /Never plan anything listed in avoid/);
  assert.match(prompt, /swimming pool in the living room/);
});

test("options with unknown items, bad costs or missing widths are refused", () => {
  for (const change of [{ replaces: "item-99" }, { cost_usd: -1 }, { cost_usd: "60" }, { width_in: null }, { title: "" }]) assert.equal(parseOptions(JSON.stringify(optionsReply({ ...lamp, ...change })), brief).ok, false, JSON.stringify(change));
  const { options } = optionsReply();
  assert.equal(parseOptions(JSON.stringify({ options: options.slice(1) }), brief).ok, false);
  assert.equal(parseOptions(JSON.stringify({ options: [{ ...options[0], items: Array(9).fill(lamp) }, ...options.slice(1)] }), brief).ok, false);
});

// --- n8n ask workflow ---

const askUrl = { url: "https://n8n.example.test/webhook/room-ask", secret: "s3cret-value" };
const reply = (text: string) => ({ text });
const b64 = Buffer.from(photo).toString("base64");

test("the ask settings need an https address, or http for a local n8n", () => {
  assert.equal(n8nAskSettings({ N8N_ASK_WEBHOOK_URL: "http://example.test/room-ask" }), null);
  assert.equal(n8nAskSettings({}), null);
  assert.deepEqual(n8nAskSettings({ N8N_ASK_WEBHOOK_URL: "https://n8n.example.test/webhook/room-ask", N8N_WEBHOOK_SECRET: " s3cret-value " }), askUrl);
});

test("the asker sends the prompt and photo, with the secret, and returns the text", async () => {
  const { network, calls } = fakeNetwork([reply("hello")]);
  assert.equal(await createN8nAsker(askUrl, network).ask("Say hello", photo), "hello");
  assert.deepEqual(calls[0].body, { prompt: "Say hello", photo: b64 });
  assert.equal(calls[0].headers.get("X-Webhook-Secret"), "s3cret-value");
});

test("the asker sends no photo when there is none, and no secret when none is set", async () => {
  const { network, calls } = fakeNetwork([reply("ok")]);
  await createN8nAsker({ url: askUrl.url, secret: null }, network).ask("Only text");
  assert.deepEqual(calls[0].body, { prompt: "Only text", photo: null });
  assert.equal(calls[0].headers.get("X-Webhook-Secret"), null);
});

test("a reply with no text, or a refused request, is an error that does not show the secret", async () => {
  await assert.rejects(createN8nAsker(askUrl, fakeNetwork([{}]).network).ask("x"), (error: Error) => error instanceof AiError && /sent no answer/.test(error.message));
  await assert.rejects(createN8nAsker(askUrl, fakeNetwork([503]).network).ask("x"), (error: Error) => /refused the request \(503\)/.test(error.message) && !/s3cret/.test(error.message));
});

test("the option writer sends the photo and limits, and checks the reply", async () => {
  const { network, calls } = fakeNetwork([reply(JSON.stringify(optionsReply()))]);
  const options = await createN8nWriter(createN8nAsker(askUrl, network)).write(photo, brief);
  assert.deepEqual(options.map(({ id }) => id), ["quick", "balanced", "full"]);
  assert.equal(options[0].items[0].product, null);
  const { prompt, photo: sent } = calls[0].body as { prompt: string; photo: string };
  assert.match(prompt, /\$166\.66, \$333\.33, \$500 in total/);
  assert.equal(sent, b64);
});

test("the option writer asks once more after a bad reply, then stops", async () => {
  const second = fakeNetwork([reply("not json"), reply(JSON.stringify(optionsReply()))]);
  await createN8nWriter(createN8nAsker(askUrl, second.network)).write(photo, brief);
  assert.equal(second.calls.length, 2);
  assert.match((second.calls[1].body as { prompt: string }).prompt, /could not be used/);

  const never = fakeNetwork([reply("not json")]);
  await assert.rejects(createN8nWriter(createN8nAsker(askUrl, never.network)).write(photo, brief), /can't use/);
  assert.equal(never.calls.length, 2);
});

test("narrower items are asked for once only", async () => {
  const { network, calls } = fakeNetwork([reply("not json")]);
  const items = [{ item: { ...lamp, width_in: 900 } as never, wall: brief.walls[0] }];
  await assert.rejects(createN8nWriter(createN8nAsker(askUrl, network)).findNarrower(brief, items));
  assert.equal(calls.length, 1);
});

test("the voice extractor sends the transcript as text only and returns form answers", async () => {
  const { network, calls } = fakeNetwork([reply(JSON.stringify({ budgetUsd: 1500, roomType: "bedroom", style: "modern", mood: "calm", ideas: "more storage" }))]);
  const spoken = await createN8nExtractor(createN8nAsker(askUrl, network)).extract("a calm modern bedroom for fifteen hundred");
  assert.equal(spoken.budgetUsd, 1500);
  const body = calls[0].body as { prompt: string; photo: unknown };
  assert.equal(body.photo, null);
  assert.match(body.prompt, /fifteen hundred/);
});
