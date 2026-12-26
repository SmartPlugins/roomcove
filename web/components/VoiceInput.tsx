"use client";

import { useState, useSyncExternalStore, type ReactNode } from "react";
import styles from "./VoiceInput.module.css";

/** The part of the browser's speech recognition API this icon uses. */
type Recognition = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};
type RecognitionConstructor = new () => Recognition;

/** Chrome and Edge name it webkitSpeechRecognition. Other browsers may not have it. */
export function getRecognitionConstructor(): RecognitionConstructor | null {
  const speech = window as unknown as { SpeechRecognition?: RecognitionConstructor; webkitSpeechRecognition?: RecognitionConstructor };
  return speech.SpeechRecognition ?? speech.webkitSpeechRecognition ?? null;
}

const never = () => () => {};

/** A microphone icon that dictates one sentence. The text it hears goes to onText. */
export function DictateButton({ label, onText }: { label: string; onText: (text: string) => void }) {
  const [listening, setListening] = useState(false);
  const [recognition, setRecognition] = useState<Recognition | null>(null);
  // The server has no browser, so it renders nothing; the browser checks support on load.
  const supported = useSyncExternalStore(never, () => getRecognitionConstructor() !== null, () => false);

  if (!supported) return null;

  function toggle() {
    if (listening) {
      recognition?.stop();
      return;
    }
    const Constructor = getRecognitionConstructor();
    if (!Constructor) return;
    const next = new Constructor();
    next.lang = "en-US";
    next.interimResults = false;
    next.continuous = false;
    next.onresult = (event) => {
      const text = event.results[0]?.[0]?.transcript.trim();
      if (text) onText(text);
    };
    next.onerror = () => setListening(false);
    next.onend = () => setListening(false);
    setRecognition(next);
    setListening(true);
    next.start();
  }

  return (
    <button
      type="button"
      className={styles.mic}
      aria-label={listening ? `Stop dictating ${label}` : `Dictate ${label}`}
      aria-pressed={listening}
      title={listening ? "Stop dictating" : "Dictate"}
      onClick={toggle}
    >
      <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
        <path fill="currentColor" d="M12 14a3 3 0 0 0 3-3V5a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3Zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.92V21h2v-2.08A7 7 0 0 0 19 11h-2Z" />
      </svg>
    </button>
  );
}

/** Wraps one text field and places the microphone icon inside its top-right corner. */
export function DictationField({ label, onText, children }: { label: string; onText: (text: string) => void; children: ReactNode }) {
  return (
    <div className={styles.wrap}>
      {children}
      <DictateButton label={label} onText={onText} />
    </div>
  );
}
