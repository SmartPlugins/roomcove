"use client";

import { useState } from "react";
import { LIMITS, type FieldErrors, type Units } from "@/lib/room";
import { parseSpokenNumber } from "@/lib/voice-answers";
import { FieldError, fieldProps } from "./RoomForm";
import { DictationField } from "./VoiceInput";
import styles from "./room.module.css";

export type WallDraft = { key: number; name: string; length: string };
type Sizes = { units: Units; walls: WallDraft[]; ceilingHeight: string };
type Props = Sizes & { errors: FieldErrors; onChange: (changes: Partial<Sizes>) => void };

const UNITS: { value: Units; name: string }[] = [
  { value: "ft", name: "Feet" },
  { value: "m", name: "Metres" },
];

export function WallsField({ units, walls, ceilingHeight, errors, onChange }: Props) {
  const hasSizes = ceilingHeight !== "" || walls.some((wall) => wall.length !== "");
  const [open, setOpen] = useState(hasSizes);
  const hasError = Object.keys(errors).some((field) => field.startsWith("walls") || field === "ceilingHeight");

  const changeWall = (key: number, changes: Partial<WallDraft>) => onChange({ walls: walls.map((wall) => (wall.key === key ? { ...wall, ...changes } : wall)) });

  function addWall() {
    const names = walls.map((wall) => wall.name);
    const letter = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"].find((candidate) => !names.includes(`Wall ${candidate}`));
    const key = Math.max(-1, ...walls.map((wall) => wall.key)) + 1;
    onChange({ walls: [...walls, { key, name: `Wall ${letter}`, length: "" }] });
  }

  return (
    <details className={styles.sizes} open={open || hasError} onToggle={(event) => setOpen(event.currentTarget.open)}>
      <summary>
        Wall sizes and ceiling height <small>Optional</small>
      </summary>
      <fieldset className={styles.units}>
        <legend>Measure in</legend>
        {UNITS.map(({ value, name }) => (
          <label key={value}>
            <input type="radio" name="units" value={value} checked={units === value} onChange={() => onChange({ units: value })} />
            {name}
          </label>
        ))}
      </fieldset>

      <ul className={styles.walls}>
        {walls.map((wall, index) => {
          const name = wall.name.trim() || `wall ${index + 1}`;
          const nameId = `wall-${wall.key}-name`;
          const lengthId = `wall-${wall.key}-length`;
          const nameError = errors[`walls.${index}.name`];
          const lengthError = errors[`walls.${index}.length`];
          return (
            <li key={wall.key}>
              <div className={styles.wallRow}>
                <label htmlFor={nameId}>Name</label>
                <label htmlFor={lengthId}>Length ({units})</label>
                <DictationField label={`${name} name`} onText={(text) => changeWall(wall.key, { name: text })}>
                  <input {...fieldProps(nameId, nameError)} autoComplete="off" maxLength={LIMITS.wallName} value={wall.name} onChange={(event) => changeWall(wall.key, { name: event.target.value })} />
                </DictationField>
                <DictationField
                  label={`${name} length`}
                  onText={(text) => {
                    const length = parseSpokenNumber(text);
                    if (length) changeWall(wall.key, { length });
                  }}
                >
                  <input {...fieldProps(lengthId, lengthError)} inputMode="decimal" autoComplete="off" value={wall.length} onChange={(event) => changeWall(wall.key, { length: event.target.value })} />
                </DictationField>
                <button className={styles.remove} type="button" aria-label={`Remove ${name}`} onClick={() => onChange({ walls: walls.filter(({ key }) => key !== wall.key) })}>
                  ×
                </button>
              </div>
              <FieldError id={nameId} error={nameError} />
              <FieldError id={lengthId} error={lengthError} />
            </li>
          );
        })}
      </ul>
      <button className={styles.secondary} type="button" disabled={walls.length >= LIMITS.walls} onClick={addWall}>
        Add a wall
      </button>
      <FieldError id="walls" error={errors.walls} />

      <div className={styles.field}>
        <label htmlFor="ceiling">Ceiling height ({units})</label>
        <DictationField
          label="ceiling height"
          onText={(text) => {
            const height = parseSpokenNumber(text);
            if (height) onChange({ ceilingHeight: height });
          }}
        >
          <input {...fieldProps("ceiling", errors.ceilingHeight)} className={styles.short} inputMode="decimal" autoComplete="off" value={ceilingHeight} onChange={(event) => onChange({ ceilingHeight: event.target.value })} />
        </DictationField>
        <FieldError id="ceiling" error={errors.ceilingHeight} />
      </div>
    </details>
  );
}
