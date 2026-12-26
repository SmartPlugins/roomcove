"use client";

import { useRef } from "react";
import { LIMITS } from "@/lib/room";
import { FieldError, fieldProps } from "./RoomForm";
import { DictationField } from "./VoiceInput";
import styles from "./room.module.css";

type Props = {
  items: string[];
  newItem: string;
  error?: string;
  onItems: (items: string[]) => void;
  onNewItem: (item: string) => void;
};

export function MustStayField({ items, newItem, error, onItems, onNewItem }: Props) {
  const input = useRef<HTMLInputElement>(null);

  function add() {
    const item = newItem.trim();
    if (item && !items.includes(item)) onItems([...items, item]);
    onNewItem("");
    input.current?.focus();
  }

  function remove(index: number) {
    onItems(items.filter((_, position) => position !== index));
    input.current?.focus();
  }

  return (
    <div className={styles.field}>
      <label htmlFor="must-stay">
        What must stay? <small>Optional</small>
      </label>
      {items.length > 0 && (
        <ul className={styles.items}>
          {items.map((item, index) => (
            <li key={item}>
              <span>{item}</span>
              <button className={styles.remove} type="button" aria-label={`Remove ${item}`} onClick={() => remove(index)}>
                ×
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className={styles.addRow}>
        <DictationField label="what must stay" onText={(text) => onNewItem(newItem.trim() ? `${newItem} ${text}` : text)}>
          <input
            ref={input}
            {...fieldProps("must-stay", error)}
            autoComplete="off"
            enterKeyHint="done"
            maxLength={LIMITS.mustStayLength}
            placeholder="For example: the grey sofa"
            value={newItem}
            onChange={(event) => onNewItem(event.target.value)}
            onKeyDown={(event) => {
              if (event.key !== "Enter" || event.nativeEvent.isComposing) return;
              event.preventDefault();
              add();
            }}
          />
        </DictationField>
        <button className={styles.secondary} type="button" disabled={items.length >= LIMITS.mustStayItems} onClick={add}>
          Add
        </button>
      </div>
      <FieldError id="must-stay" error={error} />
    </div>
  );
}
