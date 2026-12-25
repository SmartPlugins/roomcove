"use client";

import Image from "next/image";
import { MotionButton } from "./MotionButton";
import { useEffect, useRef, useState } from "react";
import { hasFastConnection, type ConnectionHint } from "@/lib/motion";
import styles from "./AboutBackdrop.module.css";

type Connection = EventTarget & ConnectionHint;

export function AboutBackdrop() {
  const root = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [policy, setPolicy] = useState({ allowed: false, automatic: false });
  const [requested, setRequested] = useState(false);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(false);
  const [inView, setInView] = useState(false);
  const [failed, setFailed] = useState(false);
  const mount = policy.allowed && !failed && inView && (policy.automatic || requested);

  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const connection = (navigator as Navigator & { connection?: Connection }).connection;
    const update = () => {
      const allowed = !reduced.matches && Boolean(document.createElement("video").canPlayType("video/mp4"));
      setPolicy({ allowed, automatic: allowed && hasFastConnection(connection) });
      setRequested(false);
      setVisible(false);
    };
    update();
    reduced.addEventListener("change", update);
    connection?.addEventListener("change", update);
    return () => { reduced.removeEventListener("change", update); connection?.removeEventListener("change", update); };
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      setInView(entry.isIntersecting);
      if (!entry.isIntersecting) setVisible(false);
    });
    observer.observe(root.current!);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const update = () => {
      const element = video.current;
      if (!element) return;
      if (paused || document.hidden) element.pause();
      else void element.play().catch(() => {
        if (video.current !== element) return;
        setPaused(true);
        setVisible(false);
      });
    };
    update();
    document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, [mount, paused]);

  function toggle() {
    if (!mount) { setRequested(true); setPaused(false); }
    else setPaused(!paused);
  }

  return (
    <div ref={root} className={styles.root} data-about-background data-state={mount && visible ? paused ? "paused" : "playing" : "still"}>
      <div className={styles.media} aria-hidden="true">
        <Image src="/brand/spark-rooms-poster.svg" alt="" fill sizes="100vw" unoptimized loading="eager" />
        {mount && <video ref={video} className={visible ? styles.visible : undefined} src="/brand/spark-rooms.mp4"
          width={1600} height={900} muted loop playsInline preload="metadata" aria-hidden="true" tabIndex={-1}
          onPlaying={() => setVisible(true)} onError={() => { setFailed(true); setVisible(false); }} />}
      </div>
      {policy.allowed && !failed && <MotionButton className={styles.toggle} icon={mount && !paused ? "pause" : "play"} onClick={toggle}
        label={mount ? paused ? "Resume background animation" : "Pause background animation" : "Play background animation"} />}
    </div>
  );
}
