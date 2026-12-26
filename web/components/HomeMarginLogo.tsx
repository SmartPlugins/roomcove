"use client";

import { useSyncExternalStore } from "react";
import { BrandMotion } from "./BrandMotion";

// Reserve a 1,280px page, at least 320px for the logo and 80px on each side.
// Keep this query in sync with the placement rules in globals.css.
const query = "(min-width: 2304px) and (min-height: 720px)";
function subscribe(notify: () => void) {
  const media = matchMedia(query);
  media.addEventListener("change", notify);
  return () => media.removeEventListener("change", notify);
}
const getSnapshot = () => matchMedia(query).matches;
const getServerSnapshot = () => false;

/** Only load an extra animation when the Home page has a spacious left margin. */
export function HomeMarginLogo() {
  const spacious = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  if (!spacious) return null;
  return (
    <aside className="home-margin-logo glass-panel" aria-label="RoomCove brand animation">
      <BrandMotion variant="margin" />
    </aside>
  );
}
