import assert from "node:assert/strict";
import { test } from "node:test";
import { parseSpokenForm } from "../lib/ai/speech-form.ts";
import { parseSpokenNumber } from "../lib/voice-answers.ts";

test("a reply with matching fields is read into form answers", () => {
  const result = parseSpokenForm('{"budgetUsd": 15000, "roomType": "bedroom", "style": "scandinavian", "mood": "calm", "ideas": "more storage"}');
  assert.deepEqual(result, { ok: true, value: { budgetUsd: 15000, roomType: "bedroom", style: "scandinavian", mood: "calm", ideas: "more storage" } });
});

test("unknown choices are reported so the model can try again", () => {
  const result = parseSpokenForm('{"budgetUsd": null, "roomType": "garage", "style": null, "mood": null, "ideas": ""}');
  assert.equal(result.ok, false);
  if (!result.ok) assert.match(result.problems.join(" "), /roomType must be one of/);
});

test("a reply that is not JSON is refused", () => {
  const result = parseSpokenForm("Sorry, I can't help with that.");
  assert.equal(result.ok, false);
});

test("a budget can't be negative or huge", () => {
  const result = parseSpokenForm('{"budgetUsd": -5, "roomType": null, "style": null, "mood": null, "ideas": ""}');
  assert.equal(result.ok, false);
});

test("spoken numbers read as plain amounts", () => {
  assert.equal(parseSpokenNumber("15k"), "15000");
  assert.equal(parseSpokenNumber("about 15 thousand dollars"), "15000");
  assert.equal(parseSpokenNumber("15,000"), "15000");
  assert.equal(parseSpokenNumber("2.4 metres"), "2.4");
  assert.equal(parseSpokenNumber("no number here"), null);
});
