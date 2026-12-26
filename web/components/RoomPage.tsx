import type { ReactNode } from "react";
import { SiteHeader } from "./SiteHeader";
import { SiteFooter } from "./SiteFooter";
import { WizardSteps } from "./WizardSteps";
import styles from "./room.module.css";

export const SAMPLE_RESULT = "Sample result, no AI used";

/** The frame around the room form and every page of a room. `sample` is a label for made-up results, and `before` goes above the title. */
export function RoomPage({ title, before, titleEnd, intro, wide, step, studio, sample, children }: { title: string; before?: ReactNode; /** Shown at the right end of the title, on the same line. */ titleEnd?: ReactNode; intro?: string; wide?: boolean; /** Which stage of the room flow this is, from 1 to 4. */ step?: number; /** A room page outside the stepped flow, such as the saved room or its edit page. */ studio?: boolean; sample?: string | false; children: ReactNode }) {
  const inStudio = Boolean(step || studio);
  return (
    <div className={styles.page}>
      <SiteHeader />
      <main id="main-content" className={wide ? `${styles.main} ${styles.wide}` : styles.main}>
        {inStudio && <h1 className={styles.studioTitle}>Room Studio</h1>}
        {step && <WizardSteps current={step} />}
        {sample && <p className={styles.sample}>{sample}</p>}
        {before}
        {inStudio ? (
          <h2 className={styles.stageTitle}>{title}</h2>
        ) : titleEnd ? (
          <div className={styles.titleRow}>
            <h1>{title}</h1>
            {titleEnd}
          </div>
        ) : (
          <h1>{title}</h1>
        )}
        {intro && <p className={styles.intro}>{intro}</p>}
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}
