"use client";

import { useSyncExternalStore } from "react";
import { hasFastConnection, type ConnectionHint } from "@/lib/motion";

type Connection = EventTarget & ConnectionHint;
const initial = { reduced: true, desktop: false, saving: true, fast: false, mp4: false, webm: false };
let snapshot = initial;
const listeners = new Set<() => void>();

/** One browser subscription and bandwidth policy for all motion players. */
function subscribe(listener: () => void) {
  listeners.add(listener);
  if (listeners.size === 1) start();
  return () => {
    listeners.delete(listener);
    if (!listeners.size) stop();
  };
}

let stop = () => {};
function start() {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const desktop = matchMedia("(min-width: 1201px)");
  const connection = (navigator as Navigator & { connection?: Connection }).connection;
  const video = document.createElement("video");
  const update = () => {
    const next = {
      reduced: reduced.matches,
      desktop: desktop.matches,
      saving: Boolean(connection?.saveData || /(^|-)2g$/.test(connection?.effectiveType ?? "")),
      fast: hasFastConnection(connection),
      mp4: Boolean(video.canPlayType("video/mp4")),
      webm: Boolean(video.canPlayType('video/webm; codecs="vp9"')),
    };
    if (Object.keys(next).some(key => next[key as keyof typeof next] !== snapshot[key as keyof typeof next])) {
      snapshot = next;
      listeners.forEach(notify => notify());
    }
  };
  update();
  reduced.addEventListener("change", update);
  desktop.addEventListener("change", update);
  connection?.addEventListener("change", update);
  stop = () => {
    reduced.removeEventListener("change", update);
    desktop.removeEventListener("change", update);
    connection?.removeEventListener("change", update);
  };
}

export function useMotionPreference(variant: "hero" | "header" | "about" | "background" | "margin") {
  const preference = useSyncExternalStore(subscribe, () => snapshot, () => initial);
  const allowed = !preference.reduced && (variant === "background" ? preference.mp4 : preference.webm) &&
    (variant !== "header" || preference.desktop);
  const automatic = allowed && (variant === "about" || variant === "background" || variant === "margin" ? preference.fast : !preference.saving);
  return { allowed, automatic };
}
