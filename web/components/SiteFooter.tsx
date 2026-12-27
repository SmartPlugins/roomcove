import Link from "next/link";
import { Wordmark } from "./Wordmark";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="in">
        <Wordmark tagline />
        <div className="footer-links">
          <Link href="/">Home</Link>
          <Link href="/about">About RoomCove</Link>
          <Link href="/start">Room Studio</Link>
        </div>
      </div>
    </footer>
  );
}
