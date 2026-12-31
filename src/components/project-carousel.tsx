"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { assetPath } from "@/lib/assets";
import type { ProjectImage } from "@/lib/types";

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
  const count = images.length;

  const prev = () => setIndex((i) => (i - 1 + count) % count);
  const next = () => setIndex((i) => (i + 1) % count);

  return (
    <div
      className="project-card-media project-carousel"
      role="region"
      aria-roledescription="carousel"
      aria-label={`${name} screenshots`}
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
          <button
            type="button"
            className="project-carousel-btn project-carousel-btn--prev"
            onClick={prev}
            aria-label="Previous screenshot"
          >
            <ChevronLeft size={18} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="project-carousel-btn project-carousel-btn--next"
            onClick={next}
            aria-label="Next screenshot"
          >
            <ChevronRight size={18} aria-hidden="true" />
          </button>
          <div className="project-carousel-dots" role="tablist" aria-label="Choose screenshot">
            {images.map((img, i) => (
              <button
                key={img.src}
                type="button"
                role="tab"
                aria-selected={i === index}
                aria-label={`Screenshot ${i + 1} of ${count}`}
                className={`project-carousel-dot${i === index ? " is-active" : ""}`}
                onClick={() => setIndex(i)}
              />
            ))}
          </div>
        </>
      ) : null}
    </div>
  );
}
