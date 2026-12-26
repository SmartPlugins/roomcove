import type { Metadata } from "next";
import { RoomForm } from "@/components/RoomForm";
import { RoomPage } from "@/components/RoomPage";
import { smallestKey } from "@/lib/ai/keys";
import { sampleMode } from "@/lib/server-context";

export const metadata: Metadata = {
  title: "Room Studio | RoomCove",
};

export default function StartPage() {
  return (
    <RoomPage wide step={1} title="Tell us about your room" intro="We only need a photo and a budget. The rest helps us match your taste. Next, you'll check what we understood.">
      <RoomForm voiceEnabled={sampleMode() || Boolean(smallestKey())} />
    </RoomPage>
  );
}
