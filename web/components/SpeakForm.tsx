"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import type { SpokenForm } from "@/lib/ai/speech-form";
import styles from "./VoiceInput.module.css";

/** ready: callout open, nothing spoken. prompting: the instruction is being read. recording: listening. working: sending the clip. */
type Status = "idle" | "ready" | "prompting" | "recording" | "working";

/** Spoken and shown before listening starts, so the person knows what to say. */
export const SPEAK_INSTRUCTION = "Tap Start when you are ready. Then describe your room out loud: your budget, the room type, the style you like, the mood, and anything you would like changed. Tap Stop when you are done.";

const MUTE_COOKIE = "roomcove_speak_prompt";
const YEAR = 60 * 60 * 24 * 365;

const never = () => () => {};

function readMuted() {
  return document.cookie.split("; ").includes(`${MUTE_COOKIE}=off`);
}

function writeMuted(muted: boolean) {
  document.cookie = muted ? `${MUTE_COOKIE}=off; path=/; max-age=${YEAR}; samesite=lax` : `${MUTE_COOKIE}=; path=/; max-age=0; samesite=lax`;
}

/** A callout opened by clicking the button. It can read the instruction aloud, records one answer, and fills the form from it. */
export function SpeakForm({ onFill }: { onFill: (form: SpokenForm) => void }) {
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");
  const [muted, setMuted] = useState(false);
  const [paused, setPaused] = useState(false);
  const popover = useRef<HTMLDivElement>(null);
  const recorder = useRef<MediaRecorder | null>(null);
  const chunks = useRef<Blob[]>([]);
  // Set when the callout closes during a recording, so that clip is thrown away.
  const discard = useRef(false);
  // Makes sure recording starts once, even if the button and the end of the prompt both ask for it.
  const started = useRef(false);
  // Checked in the browser only, so the server renders nothing here.
  const supported = useSyncExternalStore(never, () => typeof MediaRecorder !== "undefined" && Boolean(navigator.mediaDevices?.getUserMedia), () => false);

  if (!supported) return null;

  function isOpen() {
    return popover.current?.matches(":popover-open") ?? false;
  }

  function open() {
    setMessage("");
    discard.current = false;
    started.current = false;
    setPaused(false);
    const silent = readMuted();
    setMuted(silent);
    popover.current?.showPopover();
    if (silent) {
      setStatus("ready");
      return;
    }
    speakInstruction();
  }

  function close() {
    popover.current?.hidePopover();
  }

  /** Reads the instruction aloud. Recording never starts by itself: the person taps Start. */
  function speakInstruction() {
    setStatus("prompting");
    const speech = window.speechSynthesis;
    if (!speech || typeof SpeechSynthesisUtterance === "undefined") {
      setStatus("ready");
      return;
    }
    const utterance = new SpeechSynthesisUtterance(SPEAK_INSTRUCTION);
    utterance.lang = "en-US";
    // If Start was pressed during the prompt, recording has already begun, so the status is left alone.
    const finish = () => {
      if (!started.current) setStatus("ready");
    };
    utterance.onend = finish;
    utterance.onerror = finish;
    speech.speak(utterance);
  }

  /** Skips the rest of the spoken instruction and starts listening now. */
  function startNow() {
    window.speechSynthesis?.cancel();
    setPaused(false);
    void beginRecording();
  }

  /** Pauses or resumes the spoken instruction. Listening starts only when the person presses Start. */
  function togglePause() {
    const speech = window.speechSynthesis;
    if (!speech) return;
    if (paused) {
      speech.resume();
      setPaused(false);
    } else {
      speech.pause();
      setPaused(true);
    }
  }

  function toggleMuted(silent: boolean) {
    writeMuted(silent);
    setMuted(silent);
  }

  /** Runs however the callout was closed: the cross, Escape, a click outside, or after a successful fill. */
  function handleClose() {
    if (isOpen()) return;
    window.speechSynthesis?.cancel();
    if (recorder.current?.state === "recording") {
      discard.current = true;
      recorder.current.stop();
    }
    recorder.current = null;
    setStatus("idle");
  }

  async function beginRecording() {
    if (started.current || !isOpen()) return;
    started.current = true;
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      started.current = false;
      setMessage("Allow microphone access to speak your answers.");
      close();
      return;
    }
    if (!isOpen()) {
      stream.getTracks().forEach((track) => track.stop());
      return;
    }
    const next = new MediaRecorder(stream);
    chunks.current = [];
    next.ondataavailable = (event) => {
      if (event.data.size > 0) chunks.current.push(event.data);
    };
    next.onstop = () => {
      stream.getTracks().forEach((track) => track.stop());
      if (discard.current) return;
      void send(new Blob(chunks.current, { type: next.mimeType }));
    };
    recorder.current = next;
    next.start();
    setStatus("recording");
  }

  function stop() {
    recorder.current?.stop();
    setStatus("working");
  }

  async function send(audio: Blob) {
    const body = new FormData();
    body.set("audio", audio, "answers");
    try {
      const response = await fetch("/api/speech-to-form", { method: "POST", body });
      const reply = (await response.json()) as { form?: SpokenForm; errors?: { form?: string } };
      if (reply.form) {
        onFill(reply.form);
        setMessage("Check the answers below, then save.");
        close();
      } else {
        setMessage(reply.errors?.form ?? "We couldn't read that. Try again.");
        setStatus("idle");
      }
    } catch {
      setMessage("Check your connection and try again.");
      setStatus("idle");
    }
  }

  return (
    <div className={styles.speak}>
      <button className={styles.speakButton} type="button" aria-describedby="speak-hint" onClick={open}>
        Speak your answers
      </button>
      <span id="speak-hint" role="tooltip" className={styles.tip}>
        Describe your room out loud and we&apos;ll fill in the form.
      </span>
      {message && <p role="status">{message}</p>}

      <div ref={popover} popover="auto" className={styles.callout} aria-labelledby="speak-title" onToggle={handleClose}>
        <div className={styles.head}>
          <h2 id="speak-title">Speak your answers</h2>
          <div className={styles.headActions}>
            <button type="button" className={styles.iconButton} aria-label={paused ? "Resume the instructions" : "Pause the instructions"} title={paused ? "Resume" : "Pause"} disabled={status !== "prompting"} onClick={togglePause}>
              {paused ? (
                <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                  <path fill="currentColor" d="M8 5v14l11-7z" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                  <path fill="currentColor" d="M6 5h4v14H6zm8 0h4v14h-4z" />
                </svg>
              )}
            </button>
            <button type="button" className={styles.close} aria-label="Close" onClick={close}>
              ×
            </button>
          </div>
        </div>
        <p>{SPEAK_INSTRUCTION}</p>

        <div className={styles.controls}>
          <button className={styles.start} type="button" disabled={status !== "ready" && status !== "prompting"} onClick={startNow}>
            Start
          </button>
          <button className={styles.stop} type="button" disabled={status !== "recording"} onClick={stop}>
            Stop and fill in
          </button>
        </div>
        {status === "prompting" && <p className={styles.hint}>Playing the instructions…</p>}
        {status === "working" && <p className={styles.hint}>Listening to your answers…</p>}

        <label className={styles.check}>
          <input type="checkbox" checked={muted} onChange={(event) => toggleMuted(event.target.checked)} />
          Don&apos;t read these instructions aloud
        </label>
      </div>
    </div>
  );
}
