import { redirect } from "next/navigation";
import { findRoom } from "./find-room";

/** The room and its design. Goes back to the room's first page when there is no brief yet. */
export async function findDesign(params: Promise<{ id: string }>) {
  const room = await findRoom(params);
  return { ...room, design: room.design ?? redirect(`/room/${room.id}`) };
}
