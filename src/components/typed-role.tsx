"use client";

import { useEffect, useState } from "react";

const ROLES = [
  "Blue Team & SIEM Engineering",
  "Wazuh Detection & Log Tuning",
  "Security Tooling & Linux",
  "Computer Science @ JMU",
];

export function TypedRole() {
  const [idx, setIdx] = useState(0);
  const [text, setText] = useState(ROLES[0]);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const full = ROLES[idx];

    const timer = window.setTimeout(
      () => {
        if (!deleting) {
          if (text.length < full.length) {
            setText(full.slice(0, text.length + 1));
          } else {
            setDeleting(true);
          }
        } else {
          if (text.length > 0) {
            setText(text.slice(0, -1));
          } else {
            setDeleting(false);
            setIdx((i) => (i + 1) % ROLES.length);
          }
        }
      },
      !deleting && text === full ? 1900 : deleting ? 32 : 55
    );

    return () => window.clearTimeout(timer);
  }, [idx, text, deleting]);

  return (
    <p className="hero-role" aria-live="off">
      <span className="hero-role-prefix">&gt;</span>{" "}
      <span>{text}</span>
      <span className="hero-caret" aria-hidden="true" />
    </p>
  );
}
