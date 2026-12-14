"use client";

import { useEffect, useRef, useState } from "react";
import { Menu, X } from "lucide-react";

const NAV_ITEMS = [
  { href: "#about", label: "About Me" },
  { href: "#resume", label: "Resume" },
  { href: "#certifications", label: "Certifications" },
  { href: "#projects", label: "Projects" },
  { href: "#tryhackme", label: "TryHackMe" },
  { href: "#contact", label: "Contact" },
];

export function Navbar({ github }: { github?: string }) {
  const [open, setOpen] = useState(false);
  const [activeHref, setActiveHref] = useState<string>("");
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const sections = NAV_ITEMS.map((item) =>
      document.getElementById(item.href.slice(1))
    ).filter((el): el is HTMLElement => el !== null);

    if (sections.length === 0) return;

    const visible = new Map<string, number>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            visible.set(`#${entry.target.id}`, entry.intersectionRatio);
          } else {
            visible.delete(`#${entry.target.id}`);
          }
        }
        if (visible.size > 0) {
          let bestHref = "";
          let bestRatio = -1;
          for (const item of NAV_ITEMS) {
            const ratio = visible.get(item.href);
            if (ratio != null && ratio > bestRatio) {
              bestRatio = ratio;
              bestHref = item.href;
            }
          }
          if (bestHref) setActiveHref(bestHref);
        }
      },
      { rootMargin: "-25% 0px -55% 0px", threshold: [0, 0.25, 0.5, 0.75] }
    );

    for (const section of sections) io.observe(section);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const onPointerDown = (e: PointerEvent) => {
      if (
        headerRef.current &&
        e.target instanceof Node &&
        !headerRef.current.contains(e.target)
      ) {
        setOpen(false);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open]);

  return (
    <header ref={headerRef} className="cyber-nav">
      <div className="cyber-nav-inner">
        <a
          href="#top"
          className="cyber-brand"
          onClick={() => {
            setOpen(false);
            setActiveHref("");
          }}
        >
          ernest<span>@</span>jmu:~$
        </a>

        <nav className={`cyber-nav-links${open ? " is-open" : ""}`} aria-label="Primary">
          {NAV_ITEMS.map((item) => {
            const isActive = activeHref === item.href;
            return (
              <a
                key={item.href}
                href={item.href}
                className={isActive ? "is-active" : undefined}
                aria-current={isActive ? "location" : undefined}
                onClick={() => {
                  setOpen(false);
                  setActiveHref(item.href);
                }}
              >
                {item.label}
              </a>
            );
          })}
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
