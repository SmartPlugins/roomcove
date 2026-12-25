import assert from "node:assert/strict";
import { test } from "node:test";
import { hasFastConnection } from "../lib/motion.ts";

test("background motion needs a known fast connection", () => {
  assert.equal(hasFastConnection(), false);
  assert.equal(hasFastConnection({}), false);
  assert.equal(hasFastConnection({ effectiveType: "4g" }), true);
  assert.equal(hasFastConnection({ downlink: 1.5 }), true);
  assert.equal(hasFastConnection({ effectiveType: "4g", downlink: 10 }), true);
});

test("data saving, slow links and conflicting network hints keep the still", () => {
  for (const effectiveType of ["slow-2g", "2g", "3g"]) {
    assert.equal(hasFastConnection({ effectiveType, downlink: 10 }), false);
  }
  assert.equal(hasFastConnection({ saveData: true, effectiveType: "4g", downlink: 10 }), false);
  assert.equal(hasFastConnection({ effectiveType: "4g", downlink: 1.49 }), false);
  assert.equal(hasFastConnection({ downlink: Number.NaN }), false);
});
