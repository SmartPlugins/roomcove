"use client";

import Image from "next/image";
import { MotionButton } from "./MotionButton";
import { useCallback, useEffect, useRef, useState } from "react";
import { hasFastConnection, type ConnectionHint } from "@/lib/motion";

const HERO_FINISHED = "roomcove:brand-reveal-finished";
const seen = new Set<string>();
type Variant = "hero" | "header" | "about";
type Playback = "idle" | "loading" | "playing" | "paused" | "ended" | "failed";
type Connection = EventTarget & ConnectionHint;

function hasPlayed(key: string) {
  try { return seen.has(key) || sessionStorage.getItem(key) === "played"; }
  catch { return seen.has(key); }
}

function remember(key: string) {
  seen.add(key);
  try { sessionStorage.setItem(key, "played"); } catch { /* In-memory fallback. */ }
}

function useMotionPreference(variant: Variant) {
  const [preference, setPreference] = useState({ allowed: false, automatic: false });
  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const desktop = matchMedia("(min-width: 1201px)");
    const connection = (navigator as Navigator & { connection?: Connection }).connection;
    const update = () => {
      const allowed = !reduced.matches && (variant !== "header" || desktop.matches) &&
        Boolean(document.createElement("video").canPlayType('video/webm; codecs="vp9"'));
      const saving = connection?.saveData || /(^|-)2g$/.test(connection?.effectiveType ?? "");
      setPreference({ allowed, automatic: allowed && !saving && (variant !== "about" || hasFastConnection(connection)) });
    };
    update();
    reduced.addEventListener("change", update);
    desktop.addEventListener("change", update);
    connection?.addEventListener("change", update);
    return () => {
      reduced.removeEventListener("change", update);
      desktop.removeEventListener("change", update);
      connection?.removeEventListener("change", update);
    };
  }, [variant]);
  return preference;
}

/** Enhances an always-present static identity with optional video playback. */
export function BrandMotion({ variant }: { variant: Variant }) {
  const { allowed, automatic } = useMotionPreference(variant);
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);
  const [status, setStatus] = useState<Playback>("idle");
  const [repeat, setRepeat] = useState(variant !== "header");
  const root = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const wanted = useRef(false);
  const alphaVerified = useRef(false);
  const attempted = useRef(false);
  const key = `roomcove:${variant}-brand-motion:v1`;
  const hero = variant !== "header";

  const signalFinished = useCallback(() => {
    if (variant === "hero") window.dispatchEvent(new Event(HERO_FINISHED));
  }, [variant]);

  const finish = useCallback((next: Playback) => {
    wanted.current = false;
    video.current?.pause();
    setVisible(false);
    setMounted(false);
    setStatus(next);
    signalFinished();
  }, [signalFinished]);

  const play = useCallback(() => {
    const element = video.current;
    if (!element || !wanted.current || document.hidden) return;
    void element.play().catch((error: unknown) => {
      if (!wanted.current) return;
      // Autoplay can be blocked independently of codec support. Keep manual replay available.
      finish(error instanceof DOMException && error.name === "NotAllowedError" ? "idle" : "failed");
    });
  }, [finish]);

  const begin = useCallback(() => {
    attempted.current = true;
    wanted.current = true;
    setStatus("loading");
    if (video.current) { video.current.currentTime = 0; play(); }
    else { alphaVerified.current = false; setMounted(true); }
  }, [play]);

  useEffect(() => {
    const update = () => {
      if (!allowed) {
        wanted.current = false;
        video.current?.pause();
        setMounted(false);
        setVisible(false);
        setStatus("idle");
      }
    };
    update();
  }, [allowed]);

  useEffect(() => {
    if (mounted && allowed) play();
  }, [mounted, allowed, play]);

  useEffect(() => {
    if (!automatic || !root.current) return;
    let ready = variant !== "header";
    let timer: ReturnType<typeof setTimeout> | undefined;
    const inView = () => {
      const box = root.current!.getBoundingClientRect();
      return box.bottom > 0 && box.top < innerHeight;
    };
    const tryStart = () => {
      if (!ready || attempted.current || document.hidden || !inView()) return;
      if (hasPlayed(key) && !repeat) { attempted.current = true; setStatus("ended"); signalFinished(); }
      else begin();
    };
    const readySoon = () => {
      timer = setTimeout(() => { ready = true; tryStart(); }, variant === "header" ? 900 : 100);
    };
    const banner = document.querySelector('[data-brand-motion="hero"]');
    if (variant === "header" && banner && banner.getAttribute("data-settled") !== "true") {
      window.addEventListener(HERO_FINISHED, readySoon);
    } else readySoon();
    const observer = new IntersectionObserver(tryStart);
    observer.observe(root.current);
    document.addEventListener("visibilitychange", tryStart);
    return () => {
      clearTimeout(timer);
      observer.disconnect();
      window.removeEventListener(HERO_FINISHED, readySoon);
      document.removeEventListener("visibilitychange", tryStart);
    };
  }, [automatic, variant, key, repeat, begin, signalFinished]);

  useEffect(() => {
    if (!root.current) return;
    let inView = true;
    const update = () => {
      if (!inView || document.hidden) video.current?.pause();
      else play();
    };
    const observer = new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; update(); });
    observer.observe(root.current);
    document.addEventListener("visibilitychange", update);
    return () => { observer.disconnect(); document.removeEventListener("visibilitychange", update); };
  }, [play]);

  function verifyAlpha() {
    try {
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 1;
      const context = canvas.getContext("2d", { willReadFrequently: true })!;
      context.drawImage(video.current!, 0, 0, 1, 1, 0, 0, 1, 1);
      if (context.getImageData(0, 0, 1, 1).data[3] !== 0) { finish("failed"); return; }
      alphaVerified.current = true;
      if (!video.current!.paused) playing();
    } catch { finish("failed"); }
  }

  function playing() {
    if (!alphaVerified.current) return;
    remember(key);
    setVisible(true);
    setStatus("playing");
  }

  function toggle() {
    if (status === "playing" || status === "loading") {
      wanted.current = false;
      video.current?.pause();
      setStatus("paused");
    } else if (status === "paused" && video.current) {
      wanted.current = true;
      play();
    } else begin();
  }

  function toggleRepeat() {
    setRepeat(!repeat);
    if (!repeat && status !== "playing" && status !== "loading" && status !== "paused") begin();
  }

  const label = status === "playing" || status === "loading" ? "Pause animation" :
    status === "paused" ? "Resume animation" : status === "ended" ? "Replay animation" : "Play animation";

  return (
    <div ref={root} className={hero ? "brand-reveal" : "header-heart"} data-brand-motion={variant}
      data-playing={visible && allowed} data-state={status} data-settled={status === "ended" || status === "failed"}>
      {hero && <Image className="brand-reveal-poster" src="/brand/roomcove-brand-poster.png"
        alt="RoomCove: Your room, reimagined. Live it!" width={2444} height={735} unoptimized loading="eager" />}
      {mounted && allowed && (
        <video ref={video} id={hero ? "brand-reveal-video" : undefined} className="brand-motion-video"
          src={hero ? "/brand/roomcove-brand-reveal-heart-loop.webm" : "/brand/roomcove-header-heart.webm"}
          width={2444} height={735} muted loop={hero && repeat} playsInline preload="auto" aria-hidden="true" tabIndex={-1}
          onLoadedData={verifyAlpha} onPlaying={playing} onEnded={() => finish("ended")} onError={() => finish("failed")} />
      )}
      {hero && <div className="brand-reveal-controls">
        {allowed && status !== "failed" && <MotionButton icon={status === "playing" || status === "loading" ? "pause" : status === "ended" ? "replay" : "play"} label={label} onClick={toggle} aria-controls={mounted ? "brand-reveal-video" : undefined} />}
        {allowed && status !== "failed" && <MotionButton icon={repeat ? "repeat" : "repeatOne"} label={repeat ? "Turn off auto-repeat (play once)" : "Turn on auto-repeat"} aria-pressed={repeat} onClick={toggleRepeat} />}
        {allowed && mounted && <MotionButton icon="stop" label="Show static logo" onClick={() => { setRepeat(false); finish("ended"); }} />}
      </div>}
    </div>
  );
}
