import Link from "next/link";
import { RoomPage } from "@/components/RoomPage";
import { BrandIllustration } from "@/components/BrandIllustration";
import styles from "@/components/room.module.css";

export default function RoomNotFound() {
  return (
    <RoomPage title="We couldn't find this room" intro="Check that you have the whole link, or start a new room.">
      <div className={styles.empty}>
        <BrandIllustration state="empty" />
        <Link className="button big" href="/start">Start my room</Link>
      </div>
    </RoomPage>
  );
}
