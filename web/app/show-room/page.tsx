import type { Metadata } from "next";
import Link from "next/link";
import { RoomPage } from "@/components/RoomPage";
import { BrandIllustration } from "@/components/BrandIllustration";
import { ShowRoomCarousel } from "@/components/ShowRoomCarousel";
import { imageAddress, visibleExamples } from "@/lib/show-room";
import styles from "./show-room.module.css";

export const metadata: Metadata = {
  title: "Show Room | RoomCove",
  description: "See how RoomCove works: real room photos, before and after.",
};

export default function ShowRoomPage() {
  const examples = visibleExamples();
  return (
    <RoomPage wide title="Show Room" intro="See how RoomCove works">
      {examples.length === 0 ? (
        <div className={styles.empty}>
          <BrandIllustration state="empty" />
          <p>Our first examples are coming soon.</p>
          <Link className="button big" href="/start">
            Start my room
          </Link>
        </div>
      ) : (
        <>
          <ShowRoomCarousel
            rooms={examples.map((example) => ({
              id: example.id,
              title: example.title,
              summary: example.summary,
              before: imageAddress(example, "before"),
              after: imageAddress(example, "after"),
            }))}
          />
          <p className={styles.note}>
            The “After” images are made by AI.
            {examples.some(({ published }) => !published) && " Not published yet: only people running the app in development can see these rooms."}
          </p>
        </>
      )}
    </RoomPage>
  );
}
