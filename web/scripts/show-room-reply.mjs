// Copies what the AI sent back for a saved room into its Show Room example, so the
// example's page can show it. Run it after making a real image for an example.
//
//   npm run show-room-reply -- <roomId> <exampleId>          writes lib/show-room.ts
//   npm run show-room-reply -- <roomId> <exampleId> --dry    prints the line only
//
// The room comes from .data/rooms/<roomId>/room.json. Sample-mode results are refused,
// because they are not real AI replies.
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const SHOW_ROOM_FILE = path.join("lib", "show-room.ts");
const [roomId, exampleId, flag] = process.argv.slice(2);
const dry = flag === "--dry";

if (!roomId || !exampleId) stop("Usage: npm run show-room-reply -- <roomId> <exampleId> [--dry]");

const roomFile = path.join(".data", "rooms", roomId, "room.json");
const room = JSON.parse(await readFile(roomFile, "utf8").catch(() => stop(`No saved room ${roomId} in .data/rooms.`)));
const redesign = room.design?.redesign;
if (!redesign) stop(`Room ${roomId} has no saved redesign yet.`);
if (redesign.model === "sample") stop(`Room ${roomId} was made in sample mode, so it has no real AI reply.`);

const text = replyText(redesign);
const source = await readFile(SHOW_ROOM_FILE, "utf8");
const updated = withReply(source, exampleId, text);
console.log(`aiReply for ${exampleId}:\n  ${text}`);

if (dry) {
  console.log("Dry run: nothing written.");
} else {
  await writeFile(SHOW_ROOM_FILE, updated);
  console.log(`Written to ${SHOW_ROOM_FILE}.`);
}

/** The saved details in plain words: the model, the time, and the seed and cost when they were returned. */
function replyText({ model, seconds, seed, costUsd }) {
  const parts = [`Model ${model}.`];
  if (typeof seconds === "number") parts.push(`The image came back in ${seconds} seconds.`);
  if (typeof seed === "number") parts.push(`Seed ${seed}.`);
  if (typeof costUsd === "number") parts.push(`Cost $${costUsd.toFixed(3)}.`);
  if (typeof seconds !== "number" && typeof seed !== "number" && typeof costUsd !== "number") {
    parts.push("No time, seed or cost was saved.");
  }
  return parts.join(" ");
}

/** Sets aiReply on the example, replacing an earlier one or adding it before its result. */
function withReply(source, id, value) {
  const start = source.indexOf(`id: "${id}"`);
  if (start < 0) stop(`No example with id ${id} in ${SHOW_ROOM_FILE}.`);
  const resultAt = source.indexOf("\n    result: {", start);
  if (resultAt < 0) stop(`Example ${id} has no result field.`);
  const line = `    aiReply: ${JSON.stringify(value)},`;
  const earlier = source.slice(start, resultAt).match(/\n {4}aiReply: .*,/);
  if (earlier) {
    const at = start + earlier.index;
    return source.slice(0, at) + "\n" + line + source.slice(at + earlier[0].length);
  }
  return source.slice(0, resultAt) + "\n" + line + source.slice(resultAt);
}

function stop(message) {
  console.error(message);
  process.exit(1);
}
