"use client";

import { useState } from "react";
import type { OptionId } from "@/lib/ai/types";
import { OPTION_NAMES, type Choice } from "@/lib/design";
import { formatCents, toCents } from "@/lib/money";
import { totalCents, type PlannedOption } from "@/lib/plan";
import { Changes } from "./Changes";
import { StepButton } from "./StepButton";
import styles from "./room.module.css";
import design from "./design.module.css";

type OptionPickerProps = { id: string; options: PlannedOption[]; itemNames: Record<string, string>; previous?: Choice };

export function OptionPicker({ id, options, itemNames, previous }: OptionPickerProps) {
  const [picked, setPicked] = useState<OptionId>(previous?.optionId ?? options.find((option) => option.id === "balanced")?.id ?? options[0].id);
  const [kept, setKept] = useState<Partial<Record<OptionId, number[]>>>(() =>
    Object.fromEntries(options.map((option) => [option.id, option.id === previous?.optionId ? previous.kept : option.items.map(({ rank }) => rank)])),
  );
  const keptItems = (option: PlannedOption) => option.items.filter(({ rank }) => kept[option.id]?.includes(rank));
  const option = options.find((option) => option.id === picked)!;
  const chosen = keptItems(option);

  function toggle(option: PlannedOption, rank: number) {
    const ranks = kept[option.id] ?? [];
    setPicked(option.id);
    setKept({ ...kept, [option.id]: ranks.includes(rank) ? ranks.filter((other) => other !== rank) : [...ranks, rank] });
  }

  return (
    <>
      <div className={design.options} role="radiogroup" aria-label="Options">
        {options.map((option) => (
          <article key={option.id} className={option.id === picked ? `${design.option} ${design.picked}` : design.option}>
            <label className={design.pick}>
              <input type="radio" name="option" checked={option.id === picked} onChange={() => setPicked(option.id)} />
              <span>
                <b>{OPTION_NAMES[option.id]}</b>
                <small>Up to {formatCents(toCents(option.limit_usd))}</small>
              </span>
            </label>
            <p>{option.summary}</p>
            <Changes option={option} itemNames={itemNames} kept={kept[option.id]} onToggle={(rank) => toggle(option, rank)} />
            <p className={design.total}>
              <span>Estimated total</span>
              <b>{formatCents(totalCents(keptItems(option)))}</b>
            </p>
          </article>
        ))}
      </div>
      <div className={`${styles.actions} ${design.create}`}>
        <p aria-live="polite">
          {OPTION_NAMES[option.id]}, {formatCents(totalCents(chosen))} estimated
        </p>
        {chosen.length + option.moves.length > 0 ? (
          <StepButton url={`/api/rooms/${id}/redesign`} next={`/room/${id}/result`} body={{ optionId: option.id, kept: chosen.map(({ rank }) => rank) }} working="Creating your redesign…">
            Create my redesign
          </StepButton>
        ) : (
          <p className={styles.error}>Keep at least one change ticked.</p>
        )}
      </div>
    </>
  );
}
