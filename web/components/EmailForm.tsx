"use client";

import { useState, type FormEvent } from "react";
import type { FieldErrors } from "@/lib/room";
import { Field, fieldProps } from "./RoomForm";
import styles from "./room.module.css";
import design from "./design.module.css";

/** Sends the redesign images, and optionally the brief, to the visitor's email. */
export function EmailForm({ id }: { id: string }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [includeBrief, setIncludeBrief] = useState(false);
  const [sending, setSending] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [errors, setErrors] = useState<FieldErrors>({});

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (sending) return;
    setSending(true);
    setSentTo(null);
    setErrors({});
    try {
      const response = await fetch(`/api/rooms/${id}/email`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, includeBrief }),
      });
      const reply = (await response.json().catch(() => ({}))) as { ok?: boolean; errors?: FieldErrors };
      if (response.ok && reply.ok) setSentTo(email.trim());
      else setErrors(reply.errors ?? { form: "We couldn't send the email. Try again." });
    } catch {
      setErrors({ form: "We couldn't send the email. Check your connection and try again." });
    }
    setSending(false);
  }

  return (
    <section className={design.option} aria-labelledby="email">
      <h2 id="email">Email me these</h2>
      <form className={styles.form} onSubmit={submit} noValidate>
        <Field id="email-name" label="Your name" error={errors.name}>
          <input {...fieldProps("email-name", errors.name)} autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} />
        </Field>
        <Field id="email-address" label="Send to this email" error={errors.email}>
          <input {...fieldProps("email-address", errors.email)} type="email" autoComplete="email" inputMode="email" value={email} onChange={(event) => setEmail(event.target.value)} />
        </Field>
        <label className={styles.hint}>
          <input type="checkbox" checked={includeBrief} onChange={(event) => setIncludeBrief(event.target.checked)} /> Include the brief (the room summary and what we assumed)
        </label>
        <div className={styles.actions}>
          <button className="button big" type="submit" disabled={sending}>
            {sending ? "Sending…" : "Email my images"}
          </button>
          <p className={styles.status} role="status">
            {sentTo ? `Sent to ${sentTo}. Check your inbox.` : ""}
          </p>
          <p className={styles.error} role="alert">
            {errors.form ?? (Object.keys(errors).length > 0 ? "Check the highlighted answers above." : "")}
          </p>
        </div>
      </form>
    </section>
  );
}
