"use client";

import { type ReactNode, useEffect, useState } from "react";
import styles from "./IntroDeck.module.css";

function ChevronIcon({ direction }: { direction: "left" | "right" }) {
  const path = direction === "left" ? "M15 6l-6 6 6 6" : "M9 6l6 6-6 6";
  return (
    <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d={path} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** One screen at a time. Next and Previous move between the slides, and the arrow keys do the same. */
export function IntroDeck({ slides }: { slides: ReactNode[] }) {
  const [index, setIndex] = useState(0);
  const total = slides.length;

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") setIndex((i) => Math.min(total - 1, i + 1));
      if (event.key === "ArrowLeft") setIndex((i) => Math.max(0, i - 1));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [total]);

  return (
    <div className={styles.deck} role="region" aria-roledescription="carousel" aria-label="RoomCove introduction">
      <div className={styles.stage} aria-live="polite">
        {slides[index]}
      </div>
      <nav className={styles.controls} aria-label="Slides">
        <button
          type="button"
          className={styles.iconButton}
          onClick={() => setIndex((i) => Math.max(0, i - 1))}
          disabled={index === 0}
          aria-label="Previous slide"
        >
          <ChevronIcon direction="left" />
        </button>
        <span className={styles.count} data-count={total}>
          {index + 1} of {total}
        </span>
        <button
          type="button"
          className={styles.iconButton}
          onClick={() => setIndex((i) => Math.min(total - 1, i + 1))}
          disabled={index === total - 1}
          aria-label="Next slide"
        >
          <ChevronIcon direction="right" />
        </button>
      </nav>
    </div>
  );
}
