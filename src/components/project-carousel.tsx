"use client";

import { useEffect, useState, type KeyboardEvent } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { assetPath } from "@/lib/assets";
import type { ProjectImage } from "@/lib/types";

const AUTO_ADVANCE_MS = 5500;

export function ProjectCarousel({
  images,
  name,
  basePath,
}: {
  images: ProjectImage[];
  name: string;
  basePath: string;
}) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = images.length;

  const prev = () => setIndex((i) => (i - 1 + count) % count);
  const next = () => setIndex((i) => (i + 1) % count);

  useEffect(() => {
    if (count <= 1 || paused) return;
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const id = window.setTimeout(() => {
      setIndex((i) => (i + 1) % count);
    }, AUTO_ADVANCE_MS);

    return () => window.clearTimeout(id);
  }, [index, paused, count]);

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      prev();
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      next();
    }
  };

  return (
    <div
      className="project-card-media project-carousel"
      role="region"
      aria-roledescription="carousel"
      aria-label={`${name} screenshots`}
      tabIndex={count > 1 ? 0 : undefined}
      onKeyDown={count > 1 ? onKeyDown : undefined}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div
        className="project-carousel-track"
        style={{ transform: `translate3d(-${index * 100}%, 0, 0)` }}
      >
        {images.map((img, i) => {
          const isContain = img.fit !== "cover";
          return (
            <div
              key={img.src}
              className={`project-carousel-slide${isContain ? " project-carousel-slide--contain" : ""}`}
              aria-hidden={i !== index}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={assetPath(img.src, basePath)}
                alt={img.alt || `${name} screenshot ${i + 1}`}
                loading={i === 0 ? "eager" : "lazy"}
                decoding="async"
                draggable={false}
              />
            </div>
          );
        })}
      </div>

      {count > 1 ? (
        <>
          <span className="project-carousel-counter" aria-live="polite">
            {index + 1} / {count}
          </span>

          <button
            type="button"
            className="project-carousel-btn project-carousel-btn--prev"
            onClick={prev}
            aria-label="Previous screenshot"
          >
            <ChevronLeft size={20} strokeWidth={2.4} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="project-carousel-btn project-carousel-btn--next"
            onClick={next}
            aria-label="Next screenshot"
          >
            <ChevronRight size={20} strokeWidth={2.4} aria-hidden="true" />
          </button>

          <div
            className="project-carousel-dots"
            role="tablist"
            aria-label="Choose screenshot"
          >
            {images.map((img, i) => (
              <button
                key={img.src}
                type="button"
                role="tab"
                aria-selected={i === index}
                aria-label={`Screenshot ${i + 1} of ${count}`}
                className={`project-carousel-dot${i === index ? " is-active" : ""}${i === index && !paused ? " is-playing" : ""}`}
                onClick={() => setIndex(i)}
              />
            ))}
          </div>
        </>
      ) : null}
    </div>
  );
}
