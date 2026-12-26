"use client";

import Image from "next/image";
import { MotionButton } from "./MotionButton";
import { useEffect, useRef, useState } from "react";
import { useMotionPreference } from "./useMotionPreference";
import styles from "./AboutBackdrop.module.css";

export function AboutBackdrop({ active, pathname }: { active: boolean; pathname: string }) {
  const video = useRef<HTMLVideoElement>(null);
  const policy = useMotionPreference("background");
  const [headerHeight, setHeaderHeight] = useState<number | null>(null);
  const [requested, setRequested] = useState(false);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(false);
  const [failed, setFailed] = useState(false);
  const mount = active && headerHeight !== null && policy.allowed && !failed && (policy.automatic || requested);

  const policyKey = `${active}:${policy.allowed}:${policy.automatic}`;
  const [previousPolicy, setPreviousPolicy] = useState(policyKey);
  if (previousPolicy !== policyKey) {
    setPreviousPolicy(policyKey);
    setRequested(false);
    setVisible(false);
  }

  useEffect(() => {
    if (!active) return;
    const header = document.querySelector<HTMLElement>(".site-header");
    const measure = () => setHeaderHeight(header ? header.getBoundingClientRect().height : null);
    const frame = requestAnimationFrame(measure);
    const observer = new ResizeObserver(measure);
    if (header) observer.observe(header);
    return () => { cancelAnimationFrame(frame); observer.disconnect(); };
  }, [active, pathname]);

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

  if (!active) return null;

  return (
    <>
    <div className={styles.root} style={{ top: headerHeight ?? undefined }} data-site-background data-state={mount && visible ? paused ? "paused" : "playing" : "still"}>
      <div className={styles.media} aria-hidden="true">
        <Image src="/brand/spark-rooms-poster.svg" alt="" fill sizes="100vw" unoptimized loading="eager" />
        {mount && <video ref={video} className={visible ? styles.visible : undefined} src="/brand/spark-rooms.mp4"
          width={1600} height={900} muted loop playsInline preload="metadata" aria-hidden="true" tabIndex={-1}
          onPlaying={() => setVisible(true)} onError={() => { setFailed(true); setVisible(false); }} />}
      </div>
    </div>
      {headerHeight !== null && policy.allowed && !failed && <MotionButton className={styles.toggle} icon={mount && !paused ? "pause" : "play"} onClick={toggle}
        label={mount ? paused ? "Resume background animation" : "Pause background animation" : "Play background animation"} />}
    </>
  );
}
