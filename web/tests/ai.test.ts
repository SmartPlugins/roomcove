import assert from "node:assert/strict";
import { test } from "node:test";
import { createBflEditor, outputSize } from "../lib/ai/bfl.ts";
import { parseBrief } from "../lib/ai/brief.ts";
import { parseOptions } from "../lib/ai/options.ts";
import { createOneMinEditor, createOneMinReader, createOneMinWriter } from "../lib/ai/one-min.ts";
import { validateAnswers, type Answers } from "../lib/room.ts";
import { fakeNetwork } from "./network.ts";

const photo = new Uint8Array([1, 2, 3]);
const image = new Uint8Array([9, 8, 7]);
const request = { photo, width: 1600, height: 1200, instruction: "Edit image 1", seed: 42 };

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

// --- 1min.AI ---

const uploaded = { fileContent: { path: "images/room.jpg" } };
const chat = (text: string) => ({ aiRecord: { uuid: "r1", status: "SUCCESS", aiRecordDetail: { resultObject: [text] } } });

test("the reader uploads the photo, then asks about it", async () => {
  const { network, calls } = fakeNetwork([uploaded, chat(JSON.stringify(description))]);
  const brief = await createOneMinReader("test-key", network).read(photo, answers);
  assert.equal(brief.room.type, "living room");
  assert.deepEqual(calls.map(({ url }) => url), ["https://api.1min.ai/api/assets", "https://api.1min.ai/api/chat-with-ai"]);
  assert.ok(calls[0].body instanceof FormData && calls[0].body.get("asset") instanceof Blob);
  assert.equal(calls[1].headers.get("API-KEY"), "test-key");
  const body = calls[1].body as { type: string; promptObject: { prompt: string; attachments: unknown } };
  assert.equal(body.type, "UNIFY_CHAT_WITH_AI");
  assert.deepEqual(body.promptObject.attachments, { images: ["images/room.jpg"] });
  assert.doesNotMatch(body.promptObject.prompt, /500|budget/i);
});

test("the reader asks once more after a bad reply, then stops", async () => {
  const second = fakeNetwork([uploaded, chat("not JSON"), chat(JSON.stringify(description))]);
  await createOneMinReader("test-key", second.network).read(photo, answers);
  assert.equal(second.calls.length, 3);
  assert.match((second.calls[2].body as { promptObject: { prompt: string } }).promptObject.prompt, /could not be used/);

  const never = fakeNetwork([uploaded, chat("not JSON")]);
  await assert.rejects(createOneMinReader("test-key", never.network).read(photo, answers), /can't use/);
  assert.equal(never.calls.length, 3);
});

test("a slow 1min.AI edit is waited for, not sent again", async () => {
  const finished = { aiRecord: { uuid: "r1", status: "SUCCESS", temporaryUrl: "https://files.test/image.jpg" } };
  const { network, calls } = fakeNetwork([uploaded, { aiRecord: { uuid: "r1", status: "PROCESSING" } }, finished, image]);
  const result = await createOneMinEditor("test-key", "black-forest-labs/flux-kontext-pro", network).edit(request);
  assert.deepEqual(result, { bytes: image, model: "black-forest-labs/flux-kontext-pro", seed: 42, costUsd: null });
  assert.deepEqual(calls.map(({ method, url }) => `${method} ${url}`), [
    "POST https://api.1min.ai/api/assets",
    "POST https://api.1min.ai/api/features",
    "GET https://api.1min.ai/api/results/r1",
    "GET https://files.test/image.jpg",
  ]);
  assert.deepEqual((calls[1].body as { promptObject: unknown }).promptObject, { imageUrl: "images/room.jpg", prompt: "Edit image 1", aspect_ratio: "match_input_image", prompt_upsampling: false, seed: 42, format: "jpeg" });
  assert.equal(calls[3].headers.get("API-KEY"), null, "the key stays with 1min.AI");
});

test("Nano Banana 3 is asked for a 1K image and has no seed", async () => {
  const { network, calls } = fakeNetwork([uploaded, { aiRecord: { uuid: "r1", status: "SUCCESS", temporaryUrl: "https://files.test/i" } }, image]);
  const result = await createOneMinEditor("test-key", "gemini-nano-banana-3", network).edit(request);
  assert.equal(result.seed, null);
  assert.deepEqual((calls[1].body as { promptObject: unknown }).promptObject, { imageUrl: "images/room.jpg", prompt: "Edit image 1", imageSize: "1K" });
});

// --- Black Forest Labs ---

const task = { id: "t1", polling_url: "https://api.us.bfl.ai/v1/get_result?id=t1", cost: 4.5 };
const ready = { status: "Ready", result: { sample: "https://delivery.us.bfl.ai/image.jpg" } };

test("FLUX.2 pro follows the instruction as written and reports its cost", async () => {
  const { network, calls } = fakeNetwork([task, { status: "Pending" }, { status: "Generating" }, ready, image]);
  const result = await createBflEditor("test-key", "flux-2-pro", network).edit(request);
  assert.deepEqual(result, { bytes: image, model: "flux-2-pro", seed: 42, costUsd: 0.045 });
  assert.equal(calls[0].url, "https://api.bfl.ai/v1/flux-2-pro");
  assert.deepEqual(calls[0].body, { prompt: "Edit image 1", input_image: "AQID", width: 1184, height: 880, seed: 42, output_format: "jpeg", disable_pup: true });
  assert.equal(calls.filter(({ method }) => method === "POST").length, 1);
  assert.equal(calls[1].headers.get("x-key"), "test-key");
  assert.equal(calls.at(-1)?.headers.get("x-key"), null, "the key is not sent with the download");
});

test("FLUX.2 klein is not sent the setting it doesn't have", async () => {
  const { network, calls } = fakeNetwork([task, ready, image]);
  await createBflEditor("test-key", "flux-2-klein-9b", network).edit(request);
  assert.ok(!("disable_pup" in (calls[0].body as object)));
});

test("the output keeps the photo's proportions at about 1 megapixel", () => {
  for (const [width, height] of [[1600, 1200], [1200, 1600], [1600, 900], [800, 800]]) {
    const size = outputSize(width, height);
    assert.ok(Math.abs(size.width / size.height - width / height) < 0.03);
    assert.ok(Math.abs(size.width * size.height - 1024 * 1024) < 40_000);
    assert.equal((size.width % 16) + (size.height % 16), 0);
  }
});

test("failures are clear, are not retried and never show the key", async () => {
  const cases: [Parameters<typeof fakeNetwork>[0], RegExp, number][] = [
    [[402], /no credits left/, 1],
    [[403], /Check the API key/, 1],
    [[task, { status: "Request Moderated" }], /blocked/, 2],
    [[task, { status: "Error" }], /couldn't make/, 2],
    [[{ ...task, polling_url: "https://bfl.ai.attacker.test/x" }], /couldn't read/, 1],
    [[task, { status: "Pending" }], /took too long/, 181],
  ];
  for (const [replies, message, callCount] of cases) {
    const { network, calls } = fakeNetwork(replies);
    await assert.rejects(createBflEditor("test-key", "flux-2-pro", network).edit(request), (error: Error) => {
      assert.match(error.message, message);
      assert.doesNotMatch(error.message, /test-key|secret/);
      return true;
    });
    assert.equal(calls.length, callCount);
  }
});

// --- Options ---

const parsed = parseBrief(JSON.stringify(description), answers);
assert.ok(parsed.ok);
const brief = parsed.value;
const lamp = { title: "Lamp", reason: "Light", look: "brass", position: "by the sofa", cost_usd: 60, replaces: null, wall: "Wall A", width_in: 12, why: "asked" };
const optionsReply = (item: object = lamp) => ({ options: ["quick", "balanced", "full"].map((id) => ({ id, summary: "s", moves: [{ item_id: "item-1", to: "by the wall", reason: "space" }], items: [item] })) });

test("the option writer sends the photo and limits, and checks the reply", async () => {
  const { network, calls } = fakeNetwork([uploaded, chat(JSON.stringify(optionsReply()))]);
  const options = await createOneMinWriter("test-key", network).write(photo, brief);
  assert.deepEqual(options.map(({ id }) => id), ["quick", "balanced", "full"]);
  assert.equal(options[0].items[0].product, null);
  const { promptObject } = calls[1].body as { promptObject: { prompt: string; attachments: unknown } };
  assert.match(promptObject.prompt, /\$166\.66, \$333\.33, \$500 in total/);
  assert.deepEqual(promptObject.attachments, { images: ["images/room.jpg"] });
});

test("options with unknown items, bad costs or missing widths are refused", () => {
  for (const change of [{ replaces: "item-99" }, { cost_usd: -1 }, { cost_usd: "60" }, { width_in: null }, { title: "" }]) assert.equal(parseOptions(JSON.stringify(optionsReply({ ...lamp, ...change })), brief).ok, false, JSON.stringify(change));
  const { options } = optionsReply();
  assert.equal(parseOptions(JSON.stringify({ options: options.slice(1) }), brief).ok, false);
  assert.equal(parseOptions(JSON.stringify({ options: [{ ...options[0], items: Array(9).fill(lamp) }, ...options.slice(1)] }), brief).ok, false);
});

test("narrower items are asked for once only", async () => {
  const wide = parseOptions(JSON.stringify(optionsReply({ ...lamp, width_in: 900 })), brief);
  assert.ok(wide.ok);
  const { network, calls } = fakeNetwork([chat("sorry")]);
  await assert.rejects(createOneMinWriter("test-key", network).findNarrower(brief, [{ item: wide.value[0].items[0], wall: brief.walls[0] }]));
  assert.equal(calls.length, 1);
});

test("FLUX.2 pro on 1min.AI gets its own field names", async () => {
  const { network, calls } = fakeNetwork([uploaded, { aiRecord: { uuid: "r1", status: "SUCCESS", temporaryUrl: "https://files.test/i" } }, image]);
  await createOneMinEditor("test-key", "black-forest-labs/flux-2-pro", network).edit(request);
  assert.deepEqual((calls[1].body as { promptObject: unknown }).promptObject, { imageUrl: "images/room.jpg", prompt: "Edit image 1", aspect_ratio: "match_input_image", prompt_upsampling: false, seed: 42, output_format: "jpg", output_quality: 95 });
});
