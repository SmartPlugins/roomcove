import type { Metadata } from "next";
import { RoomForm } from "@/components/RoomForm";
import { RoomPage } from "@/components/RoomPage";

export const metadata: Metadata = {
  title: "Start my room | RoomCove",
};

export default function StartPage() {
  return (
    <RoomPage title="Tell us about your room" intro="We only need a photo and a budget. The rest helps us match your taste.">
      <RoomForm />
    </RoomPage>
  );
}
