"use client";

/* eslint-disable @next/next/no-img-element -- these images are already web-sized */
import { useId, useRef, useState, type KeyboardEvent } from "react";
import { BeforeAfter } from "./BeforeAfter";
import styles from "./ExampleViewer.module.css";

const TABS = ["Before", "After", "Slider"] as const;
const SLIDER = 2;

type ExampleViewerProps = { title: string; before: string; after: string; width: number; height: number; beforeAlt: string; afterAlt: string };

/** One room as Before, After and Slider tabs. All three fill the same frame, so nothing moves between tabs. */
export function ExampleViewer({ title, before, after, width, height, beforeAlt, afterAlt }: ExampleViewerProps) {
  const [open, setOpen] = useState(SLIDER);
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
    <BeforeAfter key="slider" before={before} after={after} width={width} height={height} beforeAlt={beforeAlt} afterAlt={afterAlt} label={`Compare before and after: ${title}`} />,
  ];

  return (
    <div>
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
      {views.map((view, index) => (
        <div key={TABS[index]} role="tabpanel" id={`${id}-view-${index}`} aria-labelledby={`${id}-tab-${index}`} hidden={index !== open} tabIndex={index === SLIDER ? undefined : 0} className={styles.view} style={{ maxWidth: `calc(75svh * ${width / height})` }}>
          {view}
        </div>
      ))}
    </div>
  );
}
