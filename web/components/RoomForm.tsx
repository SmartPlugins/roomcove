"use client";

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { DEFAULT_STYLE, label, LIMITS, MOODS, ROOM_TYPES, STYLES, validateAnswers, type Answers, type FieldErrors, type Room, type Units } from "@/lib/room";
import { parseSpokenNumber } from "@/lib/voice-answers";
import { MustStayField } from "./MustStayField";
import { DictationField } from "./VoiceInput";
import { SpeakForm } from "./SpeakForm";
import { PhotoField } from "./PhotoField";
import { WallsField, type WallDraft } from "./WallsField";
import styles from "./room.module.css";

/** What is typed in the form. Numbers stay as text until they are checked. */
type Draft = {
  budget: string;
  roomType: string;
  style: string;
  mood: string;
  ideas: string;
  mustStay: string[];
  units: Units;
  walls: WallDraft[];
  ceilingHeight: string;
};

/** voiceEnabled is set by the page from whether the Smallest AI key is configured. Without it, the speak control is hidden. */
export function RoomForm({ room, voiceEnabled = false }: { room?: Pick<Room, "id" | "answers">; voiceEnabled?: boolean }) {
  const [draft, setDraft] = useState(() => toDraft(room?.answers));
  const [newItem, setNewItem] = useState("");
  const [photo, setPhoto] = useState<Blob | null>(null);
  const [preparing, setPreparing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const form = useRef<HTMLFormElement>(null);

  // After a failed save, go to the first field that needs attention.
  useEffect(() => {
    if (Object.keys(errors).length === 0) return;
    form.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
  }, [errors]);

  const change = (changes: Partial<Draft>) => setDraft((current) => ({ ...current, ...changes }));

  async function save(event: FormEvent) {
    event.preventDefault();
    if (saving || preparing) return;

    // An item that was typed but not added yet still counts.
    const mustStay = newItem.trim() ? [...draft.mustStay, newItem.trim()] : draft.mustStay;
    const result = validateAnswers(toInput({ ...draft, mustStay }));
    const found: FieldErrors = result.ok ? {} : { ...result.errors };
    if (!photo && !room) found.photo = "Add a photo of your room.";
    if (!result.ok || Object.keys(found).length > 0) {
      setErrors(found);
      return;
    }

    setErrors({});
    setSaving(true);
    const body = new FormData();
    body.set("answers", JSON.stringify(result.answers));
    if (photo) body.set("photo", photo, "room.jpg");
    try {
      const response = await fetch(room ? `/api/rooms/${room.id}` : "/api/rooms", { method: room ? "PUT" : "POST", body });
      const reply = (await response.json()) as { id?: string; errors?: FieldErrors };
      if (reply.id) {
        // A full page load, so this form and its photo don't stay in memory for the next room.
        // eslint-disable-next-line @next/next/no-location-assign-relative-destination
        window.location.assign(`/room/${reply.id}`);
        return;
      }
      setErrors(reply.errors ?? { form: "We couldn't save your room. Try again." });
    } catch {
      setErrors({ form: "We couldn't save your room. Check your connection and try again." });
    }
    setSaving(false);
  }

  return (
    <form ref={form} className={`${styles.form} ${styles.roomForm}`} onSubmit={save} noValidate>
      <div className={styles.photoColumn}>
      <PhotoField
        savedUrl={room && `/room/${room.id}/photo`}
        error={errors.photo}
        onPreparing={setPreparing}
        onChange={(next) => {
          setPhoto(next);
          setErrors((current) => Object.fromEntries(Object.entries(current).filter(([field]) => field !== "photo")));
        }}
      />
      </div>

      <div className={styles.fieldColumn}>
      <Field id="budget" label="Budget in US dollars" error={errors.budgetUsd}>
        <DictationField
          label="budget"
          onText={(text) => {
            const amount = parseSpokenNumber(text);
            if (amount) change({ budget: amount });
          }}
        >
          <div className={styles.money}>
            <span aria-hidden="true">$</span>
            <input {...fieldProps("budget", errors.budgetUsd)} inputMode="decimal" autoComplete="off" required value={draft.budget} onChange={(event) => change({ budget: event.target.value })} />
          </div>
        </DictationField>
      </Field>

      <div className={styles.pair}>
        <Field id="room-type" label="Room type" optional error={errors.roomType}>
          <Select id="room-type" error={errors.roomType} empty="Choose a room" options={ROOM_TYPES} value={draft.roomType} onChange={(roomType) => change({ roomType })} />
        </Field>
        <Field id="style" label="Style" optional error={errors.style}>
          <Select id="style" error={errors.style} options={STYLES} value={draft.style} onChange={(style) => change({ style })} />
        </Field>
      </div>

      <Field id="mood" label="Mood" optional error={errors.mood}>
        <Select id="mood" error={errors.mood} empty="No preference" options={MOODS} value={draft.mood} onChange={(mood) => change({ mood })} />
      </Field>

      <Field id="ideas" label="What would you like to change?" optional error={errors.ideas}>
        <DictationField label="change notes" onText={(text) => setDraft((current) => ({ ...current, ideas: current.ideas ? `${current.ideas} ${text}` : text }))}>
          <textarea {...fieldProps("ideas", errors.ideas)} rows={5} maxLength={LIMITS.ideas} placeholder="For example: cosier in the evening, with more storage" value={draft.ideas} onChange={(event) => change({ ideas: event.target.value })} />
        </DictationField>
      </Field>

      <MustStayField items={draft.mustStay} newItem={newItem} error={errors.mustStay} onItems={(mustStay) => change({ mustStay })} onNewItem={setNewItem} />

      <WallsField
        units={draft.units}
        walls={draft.walls}
        ceilingHeight={draft.ceilingHeight}
        errors={errors}
        onChange={(changes) => {
          change(changes);
          // Wall errors go by position, so they no longer fit once the list changes.
          if (changes.walls && changes.walls.length !== draft.walls.length) {
            setErrors((current) => Object.fromEntries(Object.entries(current).filter(([field]) => !field.startsWith("walls"))));
          }
        }}
      />

      </div>

      <div className={styles.actions}>
        {voiceEnabled && (
          <SpeakForm
            onFill={(spoken) =>
              setDraft((current) => ({
                ...current,
                ...(spoken.budgetUsd !== null ? { budget: String(spoken.budgetUsd) } : {}),
                ...(spoken.roomType ? { roomType: spoken.roomType } : {}),
                ...(spoken.style ? { style: spoken.style } : {}),
                ...(spoken.mood ? { mood: spoken.mood } : {}),
                ideas: [current.ideas, spoken.ideas].filter(Boolean).join(" "),
              }))
            }
          />
        )}
        <button className="button big" type="submit" disabled={saving || preparing}>
          {saving ? "Saving…" : "Save my room"}
        </button>
        <p className={styles.error} role="alert">
          {errors.form ?? (Object.keys(errors).length > 0 ? "Check the highlighted answers above." : "")}
        </p>
      </div>
    </form>
  );
}

type FieldProps = { id: string; label: string; optional?: boolean; error?: string; children: ReactNode };

export function Field({ id, label: name, optional, error, children }: FieldProps) {
  return (
    <div className={styles.field}>
      <label htmlFor={id}>
        {name} {optional && <small>Optional</small>}
      </label>
      {children}
      <FieldError id={id} error={error} />
    </div>
  );
}

export function FieldError({ id, error }: { id: string; error?: string }) {
  return error ? (
    <p id={`${id}-error`} className={styles.error}>
      {error}
    </p>
  ) : null;
}

/** Links a control to its label and its error message. */
export function fieldProps(id: string, error?: string) {
  return { id, "aria-invalid": error ? true : undefined, "aria-describedby": error ? `${id}-error` : undefined };
}

type SelectProps = { id: string; error?: string; empty?: string; options: string[]; value: string; onChange: (value: string) => void };

export function Select({ id, error, empty, options, value, onChange }: SelectProps) {
  return (
    <select {...fieldProps(id, error)} value={value} onChange={(event) => onChange(event.target.value)}>
      {empty && <option value="">{empty}</option>}
      {options.map((option) => (
        <option key={option} value={option}>
          {label(option)}
        </option>
      ))}
    </select>
  );
}

function toDraft(answers?: Answers): Draft {
  if (!answers) {
    const walls = ["A", "B", "C", "D"].map((letter, key) => ({ key, name: `Wall ${letter}`, length: "" }));
    return { budget: "", roomType: "", style: DEFAULT_STYLE, mood: "", ideas: "", mustStay: [], units: "ft", walls, ceilingHeight: "" };
  }
  return {
    budget: String(answers.budgetUsd),
    roomType: answers.roomType ?? "",
    style: answers.style,
    mood: answers.mood ?? "",
    ideas: answers.ideas,
    mustStay: answers.mustStay,
    units: answers.units,
    walls: answers.walls.map((wall, key) => ({ key, name: wall.name, length: wall.length?.toString() ?? "" })),
    ceilingHeight: answers.ceilingHeight?.toString() ?? "",
  };
}

function toInput(draft: Draft) {
  return {
    ...draft,
    budgetUsd: toNumber(draft.budget),
    walls: draft.walls.map(({ name, length }) => ({ name, length: toNumber(length) })),
    ceilingHeight: toNumber(draft.ceilingHeight),
  };
}

/** Null when empty, and not a number when the text can't be read as one. */
function toNumber(value: string) {
  const digits = value.replace(/[$,\s]/g, "");
  return digits ? Number(digits) : null;
}
