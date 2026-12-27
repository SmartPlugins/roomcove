"use client";

import { type ReactNode, useState } from "react";
import styles from "./CardCarousel.module.css";

/** One card at a time, with Previous and Next. Next wraps back to the first card. */
export function CardCarousel({ label, items }: { label: string; items: ReactNode[] }) {
  const [index, setIndex] = useState(0);
  const total = items.length;

  return (
    <div className={styles.carousel} role="region" aria-roledescription="carousel" aria-label={label}>
      <div className={styles.viewport} aria-live="polite">
        {items[index]}
      </div>
      <div className={styles.controls}>
        <button type="button" className={styles.button} onClick={() => setIndex((i) => (i - 1 + total) % total)} aria-label="Previous card">
          Previous
        </button>
        <span className={styles.count} data-count={total}>
          {index + 1} of {total}
        </span>
        <button type="button" className={styles.button} onClick={() => setIndex((i) => (i + 1) % total)} aria-label="Next card">
          Next
        </button>
      </div>
    </div>
  );
}
