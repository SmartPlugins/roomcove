import { formatCents, toCents } from "@/lib/money";
import type { PlannedOption } from "@/lib/plan";
import design from "./design.module.css";

type ChangesProps = {
  option: Pick<PlannedOption, "moves" | "items" | "notes">;
  itemNames: Record<string, string>;
  /** With onToggle, each item gets a tick box. */
  kept?: number[];
  onToggle?: (rank: number) => void;
};

/** The moves, the ranked items with their costs, and the notes on what we changed or left out. */
export function Changes({ option: { moves, items, notes }, itemNames, kept, onToggle }: ChangesProps) {
  return (
    <>
      <ol className={design.changes}>
        {items.map(({ rank, title, reason, cost_usd }) => {
          const details = (
            <>
              <span>
                <b>{title}</b>
                <small>{reason}</small>
              </span>
              <span>{formatCents(toCents(cost_usd))}</span>
            </>
          );
          return (
            <li key={rank}>
              {onToggle ? (
                <label>
                  <input type="checkbox" checked={kept?.includes(rank) ?? false} onChange={() => onToggle(rank)} />
                  {details}
                </label>
              ) : (
                <div>{details}</div>
              )}
            </li>
          );
        })}
        {moves.map(({ item_id, to, reason }, index) => (
          <li key={`move-${index}`}>
            <div>
              <span>
                <b>
                  Move the {itemNames[item_id]} {to}
                </b>
                <small>{reason}</small>
              </span>
              <span>Free</span>
            </div>
          </li>
        ))}
      </ol>
      {notes.length > 0 && (
        <ul className={design.notes} aria-label="Good to know">
          {notes.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      )}
    </>
  );
}
