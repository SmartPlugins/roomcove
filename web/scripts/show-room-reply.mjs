// Copies the brief saved with a real room into its Show Room example, so the example's
// page can show it. The brief is the input the image generator received.
//
//   npm run show-room-reply -- <roomId> <exampleId>          writes lib/show-room.ts
//   npm run show-room-reply -- <roomId> <exampleId> --dry    prints the brief only
//
// The room comes from .data/rooms/<roomId>/room.json. Sample-mode rooms are refused,
// because their briefs are not from the real brief step.
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const SHOW_ROOM_FILE = path.join("lib", "show-room.ts");
const [roomId, exampleId, flag] = process.argv.slice(2);
const dry = flag === "--dry";

if (!roomId || !exampleId) stop("Usage: npm run show-room-reply -- <roomId> <exampleId> [--dry]");

const roomFile = path.join(".data", "rooms", roomId, "room.json");
const room = JSON.parse(await readFile(roomFile, "utf8").catch(() => stop(`No saved room ${roomId} in .data/rooms.`)));
const brief = room.design?.brief;
if (!brief) stop(`Room ${roomId} has no saved brief yet.`);
if (room.design?.redesign?.model === "sample") stop(`Room ${roomId} was made in sample mode, so its brief is not from the real brief step.`);

const source = await readFile(SHOW_ROOM_FILE, "utf8");
const updated = withBrief(source, exampleId, brief);
console.log(`brief for ${exampleId}:\n${JSON.stringify(brief, null, 2)}`);

if (dry) {
  console.log("Dry run: nothing written.");
} else {
  await writeFile(SHOW_ROOM_FILE, updated);
  console.log(`Written to ${SHOW_ROOM_FILE}.`);
}

/** Sets brief on the example, replacing an earlier one or adding it before its result. */
function withBrief(source, id, value) {
  const start = source.indexOf(`id: "${id}"`);
  if (start < 0) stop(`No example with id ${id} in ${SHOW_ROOM_FILE}.`);
  const resultAt = source.indexOf("\n    result: {", start);
  if (resultAt < 0) stop(`Example ${id} has no result field.`);
  const block = `    brief: ${JSON.stringify(value, null, 2).replace(/\n/g, "\n    ")},`;
  const earlier = source.slice(start, resultAt).match(/\n {4}brief: [\s\S]*?\n {4}\},/);
  if (earlier) {
    const at = start + earlier.index;
    return source.slice(0, at) + "\n" + block + source.slice(at + earlier[0].length);
  }
  return source.slice(0, resultAt) + "\n" + block + source.slice(resultAt);
}

function stop(message) {
  console.error(message);
  process.exit(1);
}
