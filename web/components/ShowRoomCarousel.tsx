"use client";

/* eslint-disable @next/next/no-img-element -- these images are already web-sized */
import Link from "next/link";
import { MotionButton } from "./MotionButton";
import { useEffect, useRef, useState, type CSSProperties, type FocusEvent, type KeyboardEvent, type MouseEvent, type PointerEvent } from "react";
import design from "./design.module.css";
import styles from "./ShowRoomCarousel.module.css";

export type RoomCard = { id: string; title: string; summary: string; before: string; after: string };

/** How long a card falls before it moves behind the others. Matches .falling in the CSS. */
const FALL_MS = 320;
const SWIPE_PX = 40;

/**
 * A stack of rooms that swaps by itself. The divider on the front card sweeps once, then the next
 * room comes forward. After a visitor picks a room, its divider sweeps once more and everything rests
 * until they press Play. With reduced motion set, the CSS turns the sweep off, so nothing swaps.
 */
export function ShowRoomCarousel({ rooms }: { rooms: RoomCard[] }) {
  const [current, setCurrent] = useState(0);
  const [mode, setMode] = useState<"auto" | "once" | "off">("auto");
  const [falling, setFalling] = useState<{ cards: number[]; forward: boolean }>({ cards: [], forward: true });
  const [seen, setSeen] = useState(true);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const stack = useRef<HTMLUListElement>(null);
  const landing = useRef<ReturnType<typeof setTimeout>>(undefined);
  /** Rooms left in the middle of a sweep. They finish it first, then get a whole one. */
  const partSwept = useRef(new Set<number>());
  const drag = useRef({ from: 0, moved: false });

  const count = rooms.length;
  const moving = mode !== "off" && seen && !hovered && !focused;

  useEffect(() => {
    // Coming back from an example, such as /show-room#bedroom, starts at that room.
    const returning = requestAnimationFrame(() => setCurrent((now) => Math.max(rooms.findIndex(({ id }) => `#${id}` === location.hash), now)));

    // Everything rests while nobody can see it.
    let onScreen = true;
    const update = () => setSeen(onScreen && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      update();
    });
    observer.observe(stack.current!);
    document.addEventListener("visibilitychange", update);
    return () => {
      cancelAnimationFrame(returning);
      clearTimeout(landing.current);
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, [rooms]);

  /** 0 is the front card. */
  const slotOf = (index: number, front = current) => (index - front + count) % count;

  function bringForward(to: number) {
    const steps = slotOf(to);
    if (steps === 0) return;
    // Take the shorter way round. The cards that go round the end of the stack fall first, then rise again.
    const forward = steps <= count / 2;
    setFalling({ cards: rooms.map((_, index) => index).filter((index) => (forward ? slotOf(index) < steps : slotOf(index) >= steps)), forward });
    clearTimeout(landing.current);
    landing.current = setTimeout(() => setFalling({ cards: [], forward }), FALL_MS);
    setCurrent(to);
  }

  function pick(to: number) {
    const index = (to + count) % count;
    if (index !== current) partSwept.current.add(current);
    setMode("once");
    // When the front card has the focus, the focus goes along to the new one.
    if (stack.current!.contains(document.activeElement)) stack.current!.children[index].querySelector("a")?.focus({ preventScroll: true });
    bringForward(index);
  }

  function finishSweep(index: number) {
    if (index !== current || partSwept.current.delete(index)) return;
    if (mode === "auto" && count > 1) bringForward((current + 1) % count);
    else if (mode === "once") setMode("off");
  }

  function followArrowKeys(event: KeyboardEvent) {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!step || count < 2) return;
    event.preventDefault();
    pick(current + step);
  }

  /** Keyboard focus on the stack holds it still. On the other controls, it stops the swapping. */
  function noticeFocus(event: FocusEvent<HTMLElement>) {
    if (!event.target.matches(":focus-visible")) return;
    if (stack.current!.contains(event.target)) setFocused(true);
    else if (mode === "auto" && !event.target.hasAttribute("data-play")) setMode("once");
  }

  function endDrag(event: PointerEvent) {
    const distance = event.clientX - drag.current.from;
    drag.current.moved = Math.abs(distance) > SWIPE_PX;
    if (drag.current.moved && count > 1) pick(current + (distance < 0 ? 1 : -1));
  }

  function openOrPick(event: MouseEvent, index: number) {
    if (index === current && !drag.current.moved) return;
    event.preventDefault();
    if (!drag.current.moved) pick(index);
    drag.current.moved = false;
  }

  return (
    <div className={styles.carousel} role="region" aria-roledescription="carousel" aria-label="Example rooms" onKeyDown={followArrowKeys} onFocus={noticeFocus} onBlur={() => setFocused(false)}>
      <ul
        className={styles.stack}
        ref={stack}
        onPointerEnter={(event) => setHovered(event.pointerType === "mouse")}
        onPointerLeave={() => setHovered(false)}
        onPointerDown={(event) => (drag.current = { from: event.clientX, moved: false })}
        onPointerUp={endDrag}
      >
        {rooms.map(({ id, title, summary, before, after }, index) => {
          const slot = slotOf(index);
          const front = slot === 0;
          const place = { "--slot": Math.min(slot, 2), "--layer": count - slot, "--wait": falling.cards.length > 0 ? `${0.2 + slot * 0.1}s` : "0s" } as CSSProperties;
          const fall = falling.cards.includes(index) && `${styles.falling} ${falling.forward ? styles.over : ""}`;
          return (
            <li key={id} className={`${styles.card} ${fall || ""}`} style={place} aria-hidden={!front} data-moving={front && moving}>
              <Link href={`/show-room/${id}`} draggable={false} tabIndex={front ? 0 : -1} onClick={(event) => openOrPick(event, index)}>
                <img src={after} alt="" draggable={false} />
                <img className={styles.old} src={before} alt="" draggable={false} />
                <span className={styles.divider} onAnimationIteration={() => finishSweep(index)} />
                <span className={design.before} aria-hidden="true">Before</span>
                <span className={design.after} aria-hidden="true">After</span>
                <span className={styles.text}>
                  <b>{title}</b>
                  <span>{summary}</span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>

      {count > 1 && (
        <>
          <button type="button" className={`${styles.step} ${styles.previous}`} aria-label="Previous room" onClick={() => pick(current - 1)}>
            <Icon path="M15 5l-7 7 7 7" />
          </button>
          <button type="button" className={`${styles.step} ${styles.next}`} aria-label="Next room" onClick={() => pick(current + 1)}>
            <Icon path="M9 5l7 7-7 7" />
          </button>
          <ul className={styles.names} aria-label="Choose a room">
            {rooms.map(({ id, title }, index) => (
              <li key={id}>
                <button type="button" aria-current={index === current || undefined} onClick={() => pick(index)}>
                  {title}
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
      <MotionButton className={styles.play} data-play icon={mode === "off" ? "play" : "pause"}
        label={mode === "off" ? "Play room animation" : "Pause room animation"}
        onClick={() => setMode(mode === "off" ? "auto" : "off")} />
      <p className={styles.spoken} aria-live="polite">
        {mode !== "auto" && rooms[current].title}
      </p>
    </div>
  );
}

function Icon({ path }: { path: string }) {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}
