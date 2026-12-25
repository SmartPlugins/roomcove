import Link from "next/link";
import { BrandIllustration } from "@/components/BrandIllustration";
import { RoomPage } from "@/components/RoomPage";
import styles from "@/components/room.module.css";

export default function NotFound() {
  return (
    <RoomPage title="We couldn't find this page" intro="Check the address, or start with a room of your own.">
      <div className={styles.empty}>
        <BrandIllustration state="empty" />
        <Link className="button big" href="/start">Start my room</Link>
      </div>
    </RoomPage>
  );
}
