// Where rooms are kept. Everything else uses the RoomStore interface, so a
// cloud version can replace the disk version without other changes.

import { randomBytes } from "node:crypto";
import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import type { Design } from "./design.ts";
import { exclusive } from "./exclusive.ts";
import type { CleanPhoto } from "./photo.ts";
import { isRoomId, type Answers, type Room } from "./room.ts";

export interface RoomStore {
  create(answers: Answers, photo: CleanPhoto): Promise<Room>;
  /** Null when there is no such room. */
  get(id: string): Promise<Room | null>;
  /** Keeps the current photo when none is given. Null when there is no such room. */
  update(id: string, answers: Answers, photo?: CleanPhoto): Promise<Room | null>;
  getPhoto(id: string): Promise<Uint8Array | null>;
  /** Null when the room is gone or has changed since `revision`. */
  saveDesign(id: string, revision: number, design: Design, redesign?: Uint8Array): Promise<Room | null>;
  getRedesign(id: string): Promise<Uint8Array | null>;
}

export function getStore(): RoomStore {
  if (process.env.VERCEL) {
    throw new Error("Room storage is not set up for Vercel yet. Files saved there do not last, so add a cloud version of RoomStore in lib/storage.ts.");
  }
  return createDiskStore(dataFolder());
}

export const dataFolder = () => path.join(process.cwd(), ".data");

export function createDiskStore(root: string): RoomStore {
  const folder = (id: string) => path.join(/* turbopackIgnore: true */ root, "rooms", id);
  const photoFile = (id: string) => path.join(folder(id), "photo.jpg");
  const roomFile = (id: string) => path.join(folder(id), "room.json");

  const redesignFile = (id: string) => path.join(folder(id), "redesign");

  const save = async (room: Room, files: { photo?: Uint8Array; redesign?: Uint8Array }) => {
    if (files.photo) await replaceFile(photoFile(room.id), files.photo);
    if (files.redesign) await replaceFile(redesignFile(room.id), files.redesign);
    await replaceFile(roomFile(room.id), JSON.stringify(room, null, 2));
    return room;
  };

  const get = async (id: string): Promise<Room | null> => {
    if (!isRoomId(id)) return null;
    const contents = await readIfPresent(roomFile(id));
    if (!contents) return null;
    const room = JSON.parse(contents.toString("utf8")) as Room;
    return { ...room, revision: room.revision ?? 0 }; // Rooms saved before revisions existed.
  };

  return {
    get,

    async create(answers, photo) {
      const id = randomBytes(16).toString("hex");
      const now = new Date().toISOString();
      await mkdir(folder(id), { recursive: true });
      return save({ id, createdAt: now, updatedAt: now, answers, photo: { width: photo.width, height: photo.height }, revision: 1 }, { photo: photo.bytes });
    },

    update(id, answers, photo) {
      return exclusive(folder(id), async () => {
        const room = await get(id);
        if (!room) return null;
        await rm(redesignFile(id), { force: true });
        return save(
          {
            ...room,
            updatedAt: new Date().toISOString(),
            answers,
            photo: photo ? { width: photo.width, height: photo.height } : room.photo,
            revision: room.revision + 1,
            design: undefined,
          },
          { photo: photo?.bytes },
        );
      });
    },

    saveDesign(id, revision, design, redesign) {
      return exclusive(folder(id), async () => {
        const room = await get(id);
        if (room?.revision !== revision) return null;
        return save({ ...room, updatedAt: new Date().toISOString(), revision: revision + 1, design }, { redesign });
      });
    },

    async getPhoto(id) {
      return isRoomId(id) ? readIfPresent(photoFile(id)) : null;
    },

    async getRedesign(id) {
      return isRoomId(id) ? readIfPresent(redesignFile(id)) : null;
    },
  };
}

async function readIfPresent(file: string) {
  try {
    return await readFile(file);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw error;
  }
}

/** Writes to a temporary file first, so a failed save never leaves half a file. */
async function replaceFile(file: string, contents: string | Uint8Array) {
  const temporary = `${file}.${randomBytes(4).toString("hex")}.tmp`;
  try {
    await writeFile(temporary, contents);
    await rename(temporary, file);
  } catch (error) {
    await rm(temporary, { force: true });
    throw error;
  }
}
