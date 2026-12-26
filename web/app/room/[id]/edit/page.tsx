import { RoomForm } from "@/components/RoomForm";
import { RoomPage } from "@/components/RoomPage";
import { smallestKey } from "@/lib/ai/keys";
import { sampleMode } from "@/lib/server-context";
import { findRoom } from "../find-room";

export default async function EditRoomPage({ params }: PageProps<"/room/[id]/edit">) {
  const { id, answers, design } = await findRoom(params);
  return (
    <RoomPage wide studio title="Edit your room" intro={design ? "Saving changes here clears your brief, options and redesign, so we can start again from your new answers." : "Update your answers and photo here, then save to keep your room up to date."}>
      <RoomForm room={{ id, answers }} voiceEnabled={sampleMode() || Boolean(smallestKey())} />
    </RoomPage>
  );
}
