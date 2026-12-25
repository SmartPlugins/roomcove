"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

const links = [
  { href: "/#home", label: "Home" },
  { href: "/#how", label: "How it works" },
  { href: "/#get", label: "What you get" },
  { href: "/show-room", label: "Show Room" },
  { href: "/about", label: "About" },
];

/** `showRoom` is off until the Show Room has something to show. */
export function SiteMenu({ showRoom }: { showRoom: boolean }) {
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      menuButton.current?.focus();
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [open]);

  return (
    <>
      <nav id="nav" aria-label="Main" className={open ? "open" : undefined}>
        {links.filter(({ href }) => showRoom || href !== "/show-room").map(({ href, label }) => (
          <Link key={href} href={href} onClick={() => setOpen(false)}>
            {label}
          </Link>
        ))}
      </nav>
      <div className="end">
        <Link className="button small" href="/start">
          Start my room
        </Link>
        <button
          ref={menuButton}
          className="menu"
          type="button"
          aria-label="Menu"
          aria-expanded={open}
          aria-controls="nav"
          onClick={() => setOpen(!open)}
        >
          <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <path d="M3 7h18M3 12h18M3 17h18" />
          </svg>
        </button>
      </div>
    </>
  );
}
