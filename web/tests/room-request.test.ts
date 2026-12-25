import assert from "node:assert/strict";
import { test } from "node:test";
import { readRoomRequest } from "../lib/room-request.ts";
import { jpeg } from "./jpeg.ts";

async function send(answers: unknown, photo?: Uint8Array<ArrayBuffer>, photoRequired = true) {
  const form = new FormData();
  form.set("answers", JSON.stringify(answers));
  if (photo) form.set("photo", new File([photo], "room.jpg", { type: "image/jpeg" }));
  const encoded = new Response(form);
  const body = await encoded.arrayBuffer();
  const headers = { "content-type": encoded.headers.get("content-type")!, "content-length": String(body.byteLength) };
  return readRoomRequest(new Request("http://test/", { method: "POST", body, headers }), { photoRequired });
}

async function assertRefused(result: Awaited<ReturnType<typeof send>>, status: number, field: string) {
  assert.ok(result instanceof Response);
  assert.equal(result.status, status);
  const { errors } = (await result.json()) as { errors: Record<string, string> };
  assert.ok(errors[field]);
}

test("a good form is accepted, and an edit needs no photo", async () => {
  const created = await send({ budgetUsd: 500 }, new Uint8Array(jpeg()));
  assert.ok(!(created instanceof Response) && created.photo);
  const edited = await send({ budgetUsd: 500 }, undefined, false);
  assert.ok(!(edited instanceof Response) && !edited.photo);
});

test("missing, disguised and oversized photos are refused", async () => {
  await assertRefused(await send({ budgetUsd: 500 }), 422, "photo");
  await assertRefused(await send({ budgetUsd: 500 }, new TextEncoder().encode("<html>")), 422, "photo");
  await assertRefused(await send({ budgetUsd: 500 }, new Uint8Array(4_000_001)), 413, "photo");
  await assertRefused(await send({ budgetUsd: 500 }, new Uint8Array(4_300_000)), 413, "photo");
});

test("answers are checked on the server too", async () => {
  await assertRefused(await send({ budgetUsd: 0 }, new Uint8Array(jpeg())), 422, "budgetUsd");
});
