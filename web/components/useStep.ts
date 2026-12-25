"use client";

import { useRef, useState } from "react";
import type { FieldErrors } from "@/lib/room";

/** Runs one AI step, then opens the next page. A second click while it works does nothing. */
export function useStep(url: string, next: string) {
  const running = useRef(false);
  const [working, setWorking] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});

  async function run(body: object = {}) {
    if (running.current) return;
    running.current = true;
    setWorking(true);
    setErrors({});
    try {
      const response = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      if (response.ok) {
        // A full page load, so the new result is always the one shown.
        window.location.assign(next);
        return;
      }
      const reply = (await response.json()) as { errors?: FieldErrors };
      setErrors(reply.errors ?? { form: "Something went wrong. Try again." });
    } catch {
      setErrors({ form: "We lost the connection. Wait a minute, then reload the page to see if your result is ready." });
    }
    running.current = false;
    setWorking(false);
  }

  return { run, working, errors };
}
