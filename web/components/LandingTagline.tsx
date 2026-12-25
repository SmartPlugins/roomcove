"use client";

import { useEffect, useRef, useState } from "react";
import { MotionButton } from "./MotionButton";
import styles from "./LandingTagline.module.css";

export function LandingTagline() {
  const root = useRef<HTMLDivElement>(null);
  const [allowed, setAllowed] = useState(false);
  const [active, setActive] = useState(false);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setAllowed(!reduced.matches);
    update();
    reduced.addEventListener("change", update);
    return () => reduced.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    let inView = false;
    const update = () => setActive(inView && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; update(); });
    observer.observe(root.current!);
    document.addEventListener("visibilitychange", update);
    return () => { observer.disconnect(); document.removeEventListener("visibilitychange", update); };
  }, []);

  return (
    <div ref={root} className={styles.root} data-tagline-motion data-running={allowed && active && !paused}>
      <h1 className="rise" aria-label="Your room, reimagined. Live it!">
        <span aria-hidden="true">Your room, reimagined.</span>
        <span aria-hidden="true"><span className={styles.word}>L<span className={styles.glyph}>
          <span className={styles.letter}>i</span><span className={styles.heart}>❤️</span>
        </span>ve it!</span></span>
      </h1>
      <div className={styles.controls}>
        {allowed && <MotionButton icon={paused ? "play" : "pause"} label={paused ? "Resume heart animation" : "Pause heart animation"} onClick={() => setPaused(!paused)} />}
      </div>
    </div>
  );
}
