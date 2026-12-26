"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import type { SpokenForm } from "@/lib/ai/speech-form";
import styles from "./VoiceInput.module.css";

type Status = "idle" | "prompting" | "recording" | "working";

/** Spoken and shown before listening starts, so the person knows what to say. */
export const SPEAK_INSTRUCTION = "Please describe your room out loud. Say your budget, the room type, the style you like, the mood, and anything you would like changed. Tap stop when you are done.";

const never = () => () => {};

/** A callout opened by clicking the button. It speaks the instruction, records one answer, and fills the form from it. */
export function SpeakForm({ onFill }: { onFill: (form: SpokenForm) => void }) {
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");
  const popover = useRef<HTMLDivElement>(null);
  const recorder = useRef<MediaRecorder | null>(null);
  const chunks = useRef<Blob[]>([]);
  // Set when the callout closes during a recording, so that clip is thrown away.
  const discard = useRef(false);
  // Checked in the browser only, so the server renders nothing here.
  const supported = useSyncExternalStore(never, () => typeof MediaRecorder !== "undefined" && Boolean(navigator.mediaDevices?.getUserMedia), () => false);

  if (!supported) return null;

  function isOpen() {
    return popover.current?.matches(":popover-open") ?? false;
  }

  function open() {
    setMessage("");
    discard.current = false;
    popover.current?.showPopover();
    speakInstruction();
  }

  function close() {
    popover.current?.hidePopover();
  }

  function speakInstruction() {
    setStatus("prompting");
    const speech = window.speechSynthesis;
    if (!speech || typeof SpeechSynthesisUtterance === "undefined") {
      void beginRecording();
      return;
    }
    const utterance = new SpeechSynthesisUtterance(SPEAK_INSTRUCTION);
    utterance.lang = "en-US";
    utterance.onend = () => void beginRecording();
    utterance.onerror = () => void beginRecording();
    speech.speak(utterance);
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
    // The prompt may finish after the callout was closed. Then nothing should start.
    if (!isOpen()) return;
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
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
          <button type="button" className={styles.close} aria-label="Close" onClick={close}>
            ×
          </button>
        </div>
        <p>{SPEAK_INSTRUCTION}</p>
        {status === "prompting" && <p className={styles.hint}>Playing the instructions…</p>}
        {status === "recording" && (
          <button className={styles.speakButton} type="button" aria-pressed="true" onClick={stop}>
            Stop and fill in
          </button>
        )}
        {status === "working" && <p className={styles.hint}>Listening to your answers…</p>}
      </div>
    </div>
  );
}
