"use client";

import type { ReactNode } from "react";
import type { FieldErrors } from "@/lib/room";
import { useStep } from "./useStep";
import styles from "./room.module.css";

type StepButtonProps = { url: string; next: string; body?: object; working: string; secondary?: boolean; children: ReactNode };

export function StepButton({ url, next, body, working, secondary, children }: StepButtonProps) {
  const step = useStep(url, next);
  return (
    <>
      <button className={secondary ? styles.secondary : "button big"} type="button" disabled={step.working} onClick={() => step.run(body)}>
        {step.working ? working : children}
      </button>
      <StepStatus {...step} />
    </>
  );
}

export function StepStatus({ working, errors }: { working: boolean; errors: FieldErrors }) {
  return (
    <>
      <p className={styles.status} role="status">
        {working ? "This can take a minute or two. Keep this page open." : ""}
      </p>
      <p className={styles.error} role="alert">
        {errors.form ?? (Object.keys(errors).length > 0 ? "Check the highlighted answers above." : "")}
      </p>
    </>
  );
}
