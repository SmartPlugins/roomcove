"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import type { RoomBrief } from "@/lib/ai/types";
import { LIMITS, MOODS, ROOM_TYPES, STYLES } from "@/lib/room";
import { Field, fieldProps, Select } from "./RoomForm";
import { StepStatus } from "./StepButton";
import { useStep } from "./useStep";
import styles from "./room.module.css";
import design from "./design.module.css";

type Lines = "fixed" | "colours" | "materials" | "avoid";

export function BriefForm({ id, brief, hasOptions }: { id: string; brief: RoomBrief; hasOptions: boolean }) {
  const { room, goals } = brief;
  const [draft, setDraft] = useState({
    type: room.type,
    style: goals.style,
    mood: goals.mood ?? "",
    ideas: goals.ideas,
    light: room.look.light,
    fixed: room.fixed.join("\n"),
    colours: room.look.colours.join("\n"),
    materials: room.look.materials.join("\n"),
    avoid: goals.avoid.join("\n"),
  });
  const [items, setItems] = useState(() => room.items.map(({ name, must_stay }, key) => ({ key, name, must_stay })));
  const { run, working, errors } = useStep(`/api/rooms/${id}/options`, `/room/${id}/options`);
  const form = useRef<HTMLFormElement>(null);

  useEffect(() => {
    form.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
  }, [errors]);

  const change = (changes: Partial<typeof draft>) => setDraft((current) => ({ ...current, ...changes }));
  const changeItem = (key: number, changes: { name?: string; must_stay?: boolean }) => setItems((current) => current.map((item) => (item.key === key ? { ...item, ...changes } : item)));

  function submit(event: FormEvent) {
    event.preventDefault();
    const lines = (field: Lines) => draft[field].split("\n");
    run({ ...draft, fixed: lines("fixed"), colours: lines("colours"), materials: lines("materials"), avoid: lines("avoid"), items: items.map(({ name, must_stay }) => ({ name, must_stay })) });
  }

  const linesField = (field: Lines, label: string, rows = 3) => (
    <Field id={field} label={label} error={errors[field]}>
      <textarea {...fieldProps(field, errors[field])} rows={rows} value={draft[field]} onChange={(event) => change({ [field]: event.target.value })} />
    </Field>
  );

  return (
    <form ref={form} className={`${styles.form} ${design.flush}`} onSubmit={submit} noValidate>
      <div className={styles.pair}>
        <Field id="type" label="Room type" error={errors.type}>
          <Select id="type" error={errors.type} options={ROOM_TYPES} value={draft.type} onChange={(type) => change({ type })} />
        </Field>
        <Field id="light" label="Light" error={errors.light}>
          <input {...fieldProps("light", errors.light)} value={draft.light} onChange={(event) => change({ light: event.target.value })} />
        </Field>
      </div>

      {linesField("fixed", "Windows, doors and built-in things, one per line")}

      <fieldset className={design.briefItems}>
        <legend>What&apos;s in the room</legend>
        <ul>
          {items.map(({ key, name, must_stay }, index) => (
            <li key={key}>
              <input {...fieldProps(`item-${key}`, name.trim() ? undefined : errors.items)} aria-label={`Item ${index + 1}`} value={name} onChange={(event) => changeItem(key, { name: event.target.value })} />
              <label>
                <input type="checkbox" checked={must_stay} onChange={(event) => changeItem(key, { must_stay: event.target.checked })} /> Must stay
              </label>
              <button className={styles.remove} type="button" aria-label={`Remove ${name || `item ${index + 1}`}`} onClick={() => setItems(items.filter((item) => item.key !== key))}>
                ×
              </button>
            </li>
          ))}
        </ul>
        <p className={styles.error}>{errors.items}</p>
        <button className={styles.secondary} type="button" onClick={() => setItems([...items, { key: Math.max(-1, ...items.map(({ key }) => key)) + 1, name: "", must_stay: false }])}>
          Add an item
        </button>
      </fieldset>

      <div className={styles.pair}>
        {linesField("colours", "Colours, one per line")}
        {linesField("materials", "Materials, one per line")}
        <Field id="style" label="Style" error={errors.style}>
          <Select id="style" error={errors.style} options={STYLES} value={draft.style} onChange={(style) => change({ style })} />
        </Field>
        <Field id="mood" label="Mood" error={errors.mood}>
          <Select id="mood" error={errors.mood} empty="No preference" options={MOODS} value={draft.mood} onChange={(mood) => change({ mood })} />
        </Field>
      </div>

      <Field id="ideas" label="What you'd like to change" error={errors.ideas}>
        <textarea {...fieldProps("ideas", errors.ideas)} rows={4} maxLength={LIMITS.ideas} value={draft.ideas} onChange={(event) => change({ ideas: event.target.value })} />
      </Field>
      {linesField("avoid", "What to avoid, one per line", 2)}

      <div className={styles.actions}>
        <button className="button big" type="submit" disabled={working}>
          {working ? "Planning your options…" : "See my options"}
        </button>
        {hasOptions && <p className={styles.hint}>If you change anything here, we&apos;ll plan new options and clear your redesign.</p>}
        <StepStatus working={working} errors={errors} />
      </div>
    </form>
  );
}
