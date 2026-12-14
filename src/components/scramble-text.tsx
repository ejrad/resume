"use client";

import { useEffect, useRef, useState } from "react";

const GLYPHS = "!@#$%^&*_+-=<>?/[]{}01";

export function ScrambleText({
  text,
  immediate = false,
  delay = 0,
  charMs = 26,
  className = "",
}: {
  text: string;
  immediate?: boolean;
  delay?: number;
  charMs?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [rendered, setRendered] = useState("");

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let cancelled = false;
    let hasPlayed = false;
    let raf = 0;
    let delayTimer = 0;

    const startAnimation = () => {
      if (cancelled || hasPlayed) return;
      hasPlayed = true;

      if (prefersReduced) {
        setRendered(text);
        return;
      }

      const total = text.length;
      const stepMs = Math.max(12, Math.min(charMs, Math.floor(850 / Math.max(total, 1))));
      const startTime = performance.now();
      let lastTick = 0;

      const frame = (now: number) => {
        if (cancelled) return;
        const elapsed = now - startTime;
        const settled = Math.min(total, Math.floor(elapsed / stepMs));

        if (now - lastTick >= 28 || settled >= total) {
          lastTick = now;
          if (settled >= total) {
            setRendered(text);
            return;
          }

          const scrambleLead = Math.min(total, settled + 2);
          let out = text.slice(0, settled);
          for (let i = settled; i < scrambleLead; i++) {
            const ch = text[i];
            out += ch === " " ? " " : GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
          }
          setRendered(out);
        }

        raf = window.requestAnimationFrame(frame);
      };

      raf = window.requestAnimationFrame(frame);
    };

    const trigger = () => {
      if (delay > 0 && !prefersReduced) {
        delayTimer = window.setTimeout(startAnimation, delay);
      } else {
        startAnimation();
      }
    };

    if (immediate) {
      trigger();
      return () => {
        cancelled = true;
        window.clearTimeout(delayTimer);
        if (raf) window.cancelAnimationFrame(raf);
      };
    }

    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          io.disconnect();
          trigger();
        }
      },
      { threshold: 0.01, rootMargin: "0px 0px -10px 0px" }
    );

    io.observe(el);
    return () => {
      cancelled = true;
      io.disconnect();
      window.clearTimeout(delayTimer);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, [text, immediate, delay, charMs]);

  return (
    <span
      ref={ref}
      className={`scramble-wrap${className ? ` ${className}` : ""}`}
      aria-label={text}
    >
      <span className="scramble-ghost" aria-hidden="true">
        {text}
      </span>
      <span className="scramble-live" aria-hidden="true">
        {rendered}
      </span>
    </span>
  );
}
