import assert from "node:assert/strict";
import { readdir } from "node:fs/promises";
import path from "node:path";
import { test } from "node:test";
import sharp from "sharp";
import { imageAddress, imageName, SHOW_ROOM, visibleExamples } from "../lib/show-room.ts";

const folder = path.join(import.meta.dirname, "..", "public", "show-room");
const published = SHOW_ROOM.filter((example) => example.published);

test("only published examples show in production", () => {
  const [first, second] = SHOW_ROOM;
  const examples = [{ ...first, published: true }, { ...second, published: false }];
  assert.deepEqual(visibleExamples(examples, false).map(({ id }) => id), [first.id]);
  assert.equal(visibleExamples(examples, true).length, 2);
  assert.equal(imageAddress(examples[0], "before"), `/show-room/${first.id}-before.webp`);
  assert.equal(imageAddress(examples[1], "before"), `/dev/show-room/${second.id}-before.webp`);
});

test("the public folder holds exactly the images of published examples", async () => {
  const expected = published.flatMap((example) => [imageName(example, "before"), imageName(example, "after")]);
  const found = await readdir(folder).catch(() => []);
  assert.deepEqual(found.sort(), expected.sort());
  for (const name of found) {
    const { exif, xmp, iptc } = await sharp(path.join(folder, name)).metadata();
    assert.ok(!exif && !xmp && !iptc, `${name} still has hidden details. Make it with npm run show-room-image.`);
  }
});

test("every result names its model and was checked", () => {
  assert.equal(new Set(SHOW_ROOM.map(({ id }) => id)).size, SHOW_ROOM.length);
  for (const { id, instruction, summary, words, result } of SHOW_ROOM) {
    assert.match(id, /^[a-z0-9-]+$/);
    assert.ok(summary && words && instruction.startsWith("Edit image 1"));
    assert.ok(result.model && !/sample/i.test(result.model), id);
    assert.match(result.checkedOn, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(result.changed.length > 0 && result.stayed.length > 0, id);
  }
});
