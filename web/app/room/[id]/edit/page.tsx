import { RoomForm } from "@/components/RoomForm";
import { RoomPage } from "@/components/RoomPage";
import { findRoom } from "../find-room";

export default async function EditRoomPage({ params }: PageProps<"/room/[id]/edit">) {
  const { id, answers, design } = await findRoom(params);
  return (
    <RoomPage title="Edit your room" intro={design && "Saving changes here clears your brief, options and redesign, so we can start again from your new answers."}>
      <RoomForm room={{ id, answers }} />
    </RoomPage>
  );
}
