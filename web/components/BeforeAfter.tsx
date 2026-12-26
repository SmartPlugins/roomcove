"use client";

/* eslint-disable @next/next/no-img-element -- private photos must not go through the image optimiser */
import { useState, type MouseEvent, type PointerEvent } from "react";
import design from "./design.module.css";

type BeforeAfterProps = { before: string; after: string; width: number; height: number; beforeAlt?: string; afterAlt?: string; label?: string; /** The most height it takes, as a share of the screen height. */ maxHeight?: number };

/** Drag anywhere on the picture, or use the arrow keys. Both images fill the same box, so they line up. */
export function BeforeAfter({ before, after, width, height, beforeAlt = "Your room now", afterAlt = "Your room redesigned", label = "Compare before and after", maxHeight = 75 }: BeforeAfterProps) {
  const [position, setPosition] = useState(50);

  function follow(event: PointerEvent<HTMLDivElement>) {
    if (event.type === "pointerdown") event.currentTarget.setPointerCapture(event.pointerId);
    else if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
    const box = event.currentTarget.getBoundingClientRect();
    setPosition(Math.round(Math.min(100, Math.max(0, ((event.clientX - box.left) / box.width) * 100))));
  }

  /** After a drag, the arrow keys carry on from there. */
  const focusSlider = (event: MouseEvent<HTMLDivElement>) => event.currentTarget.querySelector("input")?.focus({ preventScroll: true });

  return (
    <div className={design.slider} style={{ aspectRatio: `${width} / ${height}`, maxWidth: `calc(${maxHeight}svh * ${width / height})` }} onPointerDown={follow} onPointerMove={follow} onClick={focusSlider}>
      <img src={after} alt={afterAlt} draggable={false} />
      <img src={before} alt={beforeAlt} draggable={false} style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }} />
      <span className={design.before}>Before</span>
      <span className={design.after}>After</span>
      <span className={design.handle} style={{ left: `${position}%` }} aria-hidden="true" />
      <input type="range" min={0} max={100} value={position} aria-label={label} aria-valuetext={`${position}% before, ${100 - position}% after`} onChange={(event) => setPosition(Number(event.target.value))} />
    </div>
  );
}
