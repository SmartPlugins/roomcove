import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { SiteFooter } from "@/components/SiteFooter";
import styles from "../intro/intro.module.css";

export const metadata: Metadata = {
  title: "RoomCove | Coming next",
  description: "What comes next for RoomCove: projects, a LiDAR mobile app, shareable plan links, an assistant chat, and home planning.",
};

const upcoming = [
  ["Projects and a personal space", "Keep your rooms and plans together, in one place you can come back to."],
  ["A mobile app with LiDAR", "Measure walls and depth with your phone's LiDAR sensor, so the plan starts from real measurements."],
  ["A shareable plan link", "Send your plan to someone else with one link."],
  ["An assistant chat", "Change the plan by talking it through with an assistant."],
  ["Home planning, not just rooms", "Plan a whole home, not one room at a time."],
];

export default function ComingSoonPage() {
  return (
    <div className={styles.page} data-landing>
      <header className={styles.top}>
        <Link className={styles.mark} href="/intro" aria-label="RoomCove">
          <Image src="/brand/roomcove-logo-animated.gif" alt="RoomCove" width={1222} height={368} unoptimized priority />
        </Link>
      </header>

      <main id="main-content" tabIndex={-1} className={styles.main}>
        <section className={styles.hero} aria-labelledby="coming-title">
          <p className={styles.eyebrow}>Coming next</p>
          <h1 id="coming-title">Five things we plan to add.</h1>
          <p className={styles.lead}>RoomCove starts with one room. These are the next steps.</p>
        </section>

        <section className={styles.block} aria-label="Planned features">
          <div className={styles.cards}>
            {upcoming.map(([title, detail], index) => (
              <article key={title} className={styles.card}>
                <span className={styles.index}>{String(index + 1).padStart(2, "0")}</span>
                <h3>{title}</h3>
                <p>{detail}</p>
              </article>
            ))}
          </div>
        </section>

        <section className={styles.closing} aria-labelledby="closing-title">
          <h2 id="closing-title">Start with one room.</h2>
          <p className={styles.muted}>Upload a photo, set a budget, and see the plan before you buy anything.</p>
          <p><Link className="button big" href="/start">Start with a room photo</Link></p>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
