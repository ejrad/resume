import { ProjectCarousel } from "@/components/project-carousel";
import { assetPath } from "@/lib/assets";
import type { ParsedProject } from "@/lib/projects";

export function ProjectMedia({
  project,
  basePath,
}: {
  project: ParsedProject;
  basePath: string;
}) {
  if (project.images && project.images.length > 0) {
    return (
      <ProjectCarousel
        images={project.images}
        name={project.name}
        basePath={basePath}
      />
    );
  }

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
          <span className="project-media-route">ejrad.github.io/resume</span>
        </div>
        <div className="project-media-live-stage">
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

  return null;
}
