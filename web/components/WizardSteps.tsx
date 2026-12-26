import styles from "./room.module.css";

/** The four stages of a room, in order. The number of the current stage is passed in. */
export const WIZARD_STEPS = ["Your room", "Check the brief", "Pick an option", "Your redesign"];

/** Shows where the visitor is in the room flow, so each stage has a clear place in it. */
export function WizardSteps({ current }: { current: number }) {
  return (
    <nav aria-label="Room steps" className={styles.steps}>
      <ol>
        {WIZARD_STEPS.map((name, index) => {
          const number = index + 1;
          const state = number < current ? "done" : number === current ? "current" : "todo";
          return (
            <li key={name} data-state={state} aria-current={number === current ? "step" : undefined}>
              <span className={styles.stepNumber}>{number}</span>
              {name}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
