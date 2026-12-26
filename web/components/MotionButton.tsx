import type { ButtonHTMLAttributes } from "react";
import styles from "./MotionButton.module.css";

// Google Material Icons (Apache-2.0). Source: google/material-design-icons/src/av.
// License retained in web/legal/material-icons-LICENSE.txt.
const paths = {
  pause: "M6 19h4V5H6v14zm8-14v14h4V5h-4z",
  play: "M8 5v14l11-7z",
  replay: "M12 5V1L7 6l5 5V7c3.31 0 6 2.69 6 6s-2.69 6-6 6-6-2.69-6-6H4c0 4.42 3.58 8 8 8s8-3.58 8-8-3.58-8-8-8z",
  stop: "M6 6h12v12H6z",
  repeat: "M7 7h10v3l4-4-4-4v3H5v6h2V7zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2v4z",
  repeatOne: "M7 7h10v3l4-4-4-4v3H5v6h2V7zm10 10H7v-3l-4 4 4 4v-3h12v-6h-2v4zm-4-2V9h-1l-2 1v1h1.5v4H13z",
};

type Props = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children" | "aria-label" | "title"> & {
  icon: keyof typeof paths;
  label: string;
};

export function MotionButton({ icon, label, className = "", ...props }: Props) {
  return (
    <button {...props} type="button" className={`${styles.button} ${className}`} aria-label={label} title={label}>
      <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">
        <path d={paths[icon]} />
      </svg>
    </button>
  );
}
