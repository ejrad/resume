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

  return null;
}
