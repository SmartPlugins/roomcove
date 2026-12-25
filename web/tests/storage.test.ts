import assert from "node:assert/strict";
import { mkdtemp, readdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { after, before, test } from "node:test";
import { validateAnswers, type Answers } from "../lib/room.ts";
import { createDiskStore, getStore, type RoomStore } from "../lib/storage.ts";
import { jpeg } from "./jpeg.ts";

let root: string;
let store: RoomStore;
const photo = { bytes: jpeg(), width: 800, height: 600 };

function answers(budgetUsd: number): Answers {
  const result = validateAnswers({ budgetUsd });
  assert.ok(result.ok);
  return result.answers;
}

before(async () => {
  root = await mkdtemp(path.join(tmpdir(), "roomcove-test-"));
  store = createDiskStore(root);
});
after(() => rm(root, { recursive: true, force: true }));

test("a saved room can be read back by a new store", async () => {
  const room = await store.create(answers(500), photo);
  assert.match(room.id, /^[0-9a-f]{32}$/);
  assert.deepEqual(await createDiskStore(root).get(room.id), room);
  assert.deepEqual(new Uint8Array((await store.getPhoto(room.id))!), photo.bytes);
  assert.deepEqual((await readdir(path.join(root, "rooms", room.id))).sort(), ["photo.jpg", "room.json"]);
});

test("an update keeps the photo unless there is a new one", async () => {
  const { id, createdAt } = await store.create(answers(500), photo);
  const updated = await store.update(id, answers(900));
  assert.equal(updated?.answers.budgetUsd, 900);
  assert.equal(updated?.createdAt, createdAt);
  assert.deepEqual(new Uint8Array((await store.getPhoto(id))!), photo.bytes);

  const replacement = { bytes: jpeg({ width: 400 }), width: 400, height: 600 };
  assert.equal((await store.update(id, answers(900), replacement))?.photo.width, 400);
  assert.deepEqual(new Uint8Array((await store.getPhoto(id))!), replacement.bytes);
});

test("wrong and unsafe IDs find nothing", async () => {
  for (const id of ["0".repeat(32), "", "..", "../../package", "A".repeat(32), "..%2f..%2fetc"]) {
    assert.equal(await store.get(id), null, id);
    assert.equal(await store.getPhoto(id), null, id);
    assert.equal(await store.update(id, answers(1)), null, id);
  }
});

test("on Vercel, storage stops with a clear error", () => {
  const original = process.env.VERCEL;
  process.env.VERCEL = "1";
  try {
    assert.throws(getStore, /not set up for Vercel/);
  } finally {
    if (original === undefined) delete process.env.VERCEL;
    else process.env.VERCEL = original;
  }
});
