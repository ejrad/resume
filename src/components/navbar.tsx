"use client";

import { useState } from "react";
import { Menu, X } from "lucide-react";

const NAV_ITEMS = [
  { href: "#about", label: "About Me" },
  { href: "#resume", label: "Resume" },
  { href: "#certifications", label: "Certifications" },
  { href: "#projects", label: "Projects" },
  { href: "#tryhackme", label: "TryHackMe Practice" },
  { href: "#contact", label: "Contact" },
];

export function Navbar({ github }: { github?: string }) {
  const [open, setOpen] = useState(false);

  return (
    <header className="cyber-nav">
      <div className="cyber-nav-inner">
        <a href="#top" className="cyber-brand">
          ernest<span>@</span>jmu:~$
        </a>

        <nav className={`cyber-nav-links${open ? " is-open" : ""}`} aria-label="Primary">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
            >
              {item.label}
            </a>
          ))}
          {github ? (
            <a
              href={`https://github.com/${github}`}
              target="_blank"
              rel="noreferrer"
              className="cyber-nav-ext"
              onClick={() => setOpen(false)}
            >
              GitHub ↗
            </a>
          ) : null}
        </nav>

        <button
          type="button"
          className="cyber-menu-btn"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>
    </header>
  );
}
