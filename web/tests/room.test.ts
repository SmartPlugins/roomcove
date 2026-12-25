import assert from "node:assert/strict";
import { test } from "node:test";
import { validateAnswers } from "../lib/room.ts";

const errorsFor = (input: unknown) => {
  const result = validateAnswers(input);
  return result.ok ? {} : result.errors;
};

test("only the budget is required, and the style starts as match my room", () => {
  const result = validateAnswers({ budgetUsd: 500 });
  assert.ok(result.ok);
  assert.deepEqual(result.answers, { budgetUsd: 500, roomType: null, style: "match my room", mood: null, ideas: "", mustStay: [], units: "ft", walls: [], ceilingHeight: null });
});

test("the budget must be a number above zero", () => {
  for (const budgetUsd of [undefined, null, 0, -5, NaN, Infinity, "500", 1_000_001]) {
    assert.ok(errorsFor({ budgetUsd }).budgetUsd, String(budgetUsd));
  }
});

test("choices must come from the lists", () => {
  const errors = errorsFor({ budgetUsd: 1, roomType: "garage", style: "gothic", mood: 7, units: "miles" });
  assert.deepEqual(Object.keys(errors).sort(), ["mood", "roomType", "style", "units"]);
});

test("text is trimmed, empty items are dropped and long text is refused", () => {
  const result = validateAnswers({ budgetUsd: 1, ideas: "  cosier ", mustStay: [" sofa ", "", "  "] });
  assert.ok(result.ok);
  assert.equal(result.answers.ideas, "cosier");
  assert.deepEqual(result.answers.mustStay, ["sofa"]);

  const errors = errorsFor({ budgetUsd: 1, ideas: "x".repeat(2001), mustStay: ["x".repeat(81)] });
  assert.deepEqual(Object.keys(errors).sort(), ["ideas", "mustStay"]);
  assert.ok(errorsFor({ budgetUsd: 1, mustStay: [{}] }).mustStay);
});

test("wall errors name the wall, and limits follow the units", () => {
  const walls = [{ name: "Wall A", length: 100 }, { name: " ", length: 0 }];
  assert.deepEqual(Object.keys(errorsFor({ budgetUsd: 1, units: "ft", walls })).sort(), ["walls.1.length", "walls.1.name"]);
  assert.ok(errorsFor({ budgetUsd: 1, units: "m", walls })["walls.0.length"]);
  assert.ok(errorsFor({ budgetUsd: 1, walls: Array(13).fill({ name: "Wall", length: null }) }).walls);
  assert.ok(errorsFor({ budgetUsd: 1, units: "m", ceilingHeight: 16 }).ceilingHeight);
});

test("input that is not a form is refused, and unknown fields are dropped", () => {
  for (const input of [null, "text", 5, []]) assert.ok(errorsFor(input).budgetUsd);
  const result = validateAnswers({ budgetUsd: 1, admin: true });
  assert.ok(result.ok);
  assert.ok(!("admin" in result.answers));
});
