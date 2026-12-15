"use client";

import { StatusDot } from "@astryxdesign/core/StatusDot";
import { assetPath } from "@/lib/assets";
import type { ParsedProject } from "@/lib/projects";

export function ProjectMedia({
  project,
  basePath,
}: {
  project: ParsedProject;
  basePath: string;
}) {
  if (project.image) {
    const isContain = project.imageFit === "contain";
    return (
      <div
        className={`project-card-media${isContain ? " project-card-media--contain" : ""}`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={assetPath(project.image, basePath)}
          alt={project.imageAlt || project.name}
          width={isContain ? 371 : 1024}
          height={isContain ? 486 : 502}
          loading="lazy"
          decoding="async"
          draggable={false}
        />
      </div>
    );
  }

  if (project.mediaFallback === "live-site") {
    return (
      <div
        className="project-card-media project-card-media--live"
        aria-hidden="true"
      >
        <div className="project-media-chrome">
          <span className="project-media-status">
            <StatusDot
              variant="success"
              label="Live — currently viewing this portfolio"
            />
            <span>LIVE · YOU ARE HERE</span>
          </span>
          <span className="project-media-route">ejrad.github.io/resume</span>
        </div>
        <div className="project-media-live-stage">
          <div className="project-media-live-copy">
            <span className="project-media-kicker">Current Page</span>
            <span className="project-media-headline">
              Interactive Portfolio &amp; Live Sync
            </span>
            <span className="project-media-sub">
              You&apos;re viewing this build live right now — WebGL globe,
              automated THM stats &amp; cached commit feed.
            </span>
          </div>
          <svg
            className="project-media-globe-glyph"
            viewBox="0 0 96 96"
            fill="none"
          >
            <circle
              cx="48"
              cy="48"
              r="34"
              stroke="currentColor"
              strokeWidth="1.2"
              strokeDasharray="3 3"
              opacity="0.7"
            />
            <ellipse
              cx="48"
              cy="48"
              rx="18"
              ry="34"
              stroke="currentColor"
              strokeWidth="1.1"
              opacity="0.55"
            />
            <ellipse
              cx="48"
              cy="48"
              rx="34"
              ry="13"
              stroke="currentColor"
              strokeWidth="1.1"
              opacity="0.55"
            />
            <circle cx="48" cy="48" r="3.5" fill="currentColor" opacity="0.9" />
          </svg>
        </div>
      </div>
    );
  }

  return (
    <div
      className="project-card-media project-card-media--planning"
      aria-hidden="true"
    >
      <div className="project-media-chrome">
        <span className="project-media-status project-media-status--muted">
          <StatusDot
            variant="neutral"
            label="In planning — early concept wireframe"
          />
          <span>IN PLANNING · EARLY DESIGN</span>
        </span>
        <span className="project-media-route">AAC Symbol Grid</span>
      </div>
      <div className="project-media-blueprint">
        <div className="project-media-aac-grid">
          <span className="aac-tile aac-tile--accent" />
          <span className="aac-tile" />
          <span className="aac-tile" />
          <span className="aac-tile" />
          <span className="aac-tile" />
          <span className="aac-tile aac-tile--accent" />
          <span className="aac-tile" />
          <span className="aac-tile" />
        </div>
        <span className="project-media-blueprint-note">
          Interface &amp; symbol-library licensing in progress — UI preview
          coming soon
        </span>
      </div>
    </div>
  );
}
