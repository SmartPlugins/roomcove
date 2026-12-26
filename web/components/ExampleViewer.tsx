"use client";

/* eslint-disable @next/next/no-img-element -- these images are already web-sized */
import { useId, useRef, useState, type KeyboardEvent } from "react";
import { BeforeAfter } from "./BeforeAfter";
import styles from "./ExampleViewer.module.css";

const TABS = ["Before", "After", "Slider"] as const;
const SLIDER = 2;
/** How tall the picture may be, as a share of the screen height: the normal size, and the larger one from the Larger button. */
const SIZES = { normal: 50, large: 75 } as const;
const ENLARGE = "M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5";
const SHRINK = "M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5";

/** fitHeight: the most height the normal size takes, as a share of the screen height. Defaults to 50. */
type ExampleViewerProps = { title: string; before: string; after: string; width: number; height: number; beforeAlt: string; afterAlt: string; fitHeight?: number };

function Icon({ path }: { path: string }) {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}

/** One room as Before, After and Slider tabs. All three fill the same frame, so nothing moves between tabs. */
export function ExampleViewer({ title, before, after, width, height, beforeAlt, afterAlt, fitHeight = SIZES.normal }: ExampleViewerProps) {
  const [open, setOpen] = useState(SLIDER);
  const [large, setLarge] = useState(false);
  const maxHeight = large ? SIZES.large : fitHeight;
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const id = useId();

  function moveBetweenTabs(event: KeyboardEvent) {
    const last = TABS.length - 1;
    const to = { ArrowLeft: open === 0 ? last : open - 1, ArrowRight: open === last ? 0 : open + 1, Home: 0, End: last }[event.key];
    if (to === undefined) return;
    event.preventDefault();
    setOpen(to);
    tabs.current[to]?.focus();
  }

  const photo = (src: string, alt: string) => <img className={styles.photo} src={src} alt={alt} style={{ aspectRatio: `${width} / ${height}` }} />;
  const views = [
    photo(before, beforeAlt),
    photo(after, afterAlt),
    <BeforeAfter key="slider" before={before} after={after} width={width} height={height} beforeAlt={beforeAlt} afterAlt={afterAlt} label={`Compare before and after: ${title}`} maxHeight={maxHeight} />,
  ];

  return (
    <div className={large ? styles.expanded : undefined} role={large ? "dialog" : undefined} aria-modal={large || undefined} aria-label={large ? `${title}, enlarged` : undefined} onKeyDown={(event) => { if (large && event.key === "Escape") setLarge(false); }} onClick={(event) => { if (large && event.target === event.currentTarget) setLarge(false); }}>
      <div className={styles.controls}>
      <div className={styles.tabs} role="tablist" aria-label="View of the room" onKeyDown={moveBetweenTabs}>
        {TABS.map((name, index) => (
          <button
            key={name}
            ref={(button) => {
              tabs.current[index] = button;
            }}
            type="button"
            role="tab"
            id={`${id}-tab-${index}`}
            aria-controls={`${id}-view-${index}`}
            aria-selected={index === open}
            tabIndex={index === open ? 0 : -1}
            onClick={() => setOpen(index)}
          >
            {name}
          </button>
        ))}
      </div>
      <button type="button" className={styles.size} aria-label={large ? "Shrink the picture" : "Enlarge the picture"} title={large ? "Shrink" : "Enlarge"} aria-pressed={large} onClick={() => setLarge(!large)}>
        <Icon path={large ? SHRINK : ENLARGE} />
      </button>
      </div>
      {views.map((view, index) => (
        <div key={TABS[index]} role="tabpanel" id={`${id}-view-${index}`} aria-labelledby={`${id}-tab-${index}`} hidden={index !== open} tabIndex={index === SLIDER ? undefined : 0} className={styles.view} style={{ maxWidth: `calc(${maxHeight}svh * ${width / height})` }}>
          {view}
        </div>
      ))}
    </div>
  );
}
