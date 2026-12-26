"use client";

import { usePathname } from "next/navigation";
import { AboutBackdrop } from "./AboutBackdrop";

/** The root layout preserves one background player between non-Home pages. */
export function SiteBackground() {
  const pathname = usePathname();
  return <AboutBackdrop active={pathname !== "/"} pathname={pathname} />;
}
