import Link from "next/link";
import { Wordmark } from "./Wordmark";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="in">
        <Wordmark tagline />
        <div className="footer-links">
          <Link href="/about">About RoomCove</Link>
          <Link href="/start">Start my room</Link>
        </div>
      </div>
    </footer>
  );
}
