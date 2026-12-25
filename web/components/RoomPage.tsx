import type { ReactNode } from "react";
import { SiteHeader } from "./SiteHeader";
import { SiteFooter } from "./SiteFooter";
import styles from "./room.module.css";

export const SAMPLE_RESULT = "Sample result, no AI used";

/** The frame around the room form and every page of a room. `sample` is a label for made-up results, and `before` goes above the title. */
export function RoomPage({ title, before, intro, wide, sample, children }: { title: string; before?: ReactNode; intro?: string; wide?: boolean; sample?: string | false; children: ReactNode }) {
  return (
    <div className={styles.page}>
      <SiteHeader />
      <main id="main-content" className={wide ? `${styles.main} ${styles.wide}` : styles.main}>
        {sample && <p className={styles.sample}>{sample}</p>}
        {before}
        <h1>{title}</h1>
        {intro && <p className={styles.intro}>{intro}</p>}
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}
