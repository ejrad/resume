import { GithubCommitTicker } from "@/components/github-commit-ticker";
import { Reveal } from "@/components/reveal";
import { TiltCard } from "@/components/tilt-card";
import { assetPath } from "@/lib/assets";
import { getCommits } from "@/lib/data";
import { parseProject } from "@/lib/projects";
import type { ParsedProject } from "@/lib/projects";
import type { Profile } from "@/lib/types";

function ProjectMedia({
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
            <span className="project-media-pulse" />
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
          <span className="project-media-dot" />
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

export function ProjectsSection({
  profile,
  basePath = "",
}: {
  profile: Profile;
  basePath?: string;
}) {
  const projects = profile.projects || [];
  if (projects.length === 0) return null;

  const parsedProjects = projects.map(parseProject);
  const cachedCommits = getCommits();

  return (
    <section id="projects" className="aero-band aero-band-projects">
      <div className="aero-band-inner">
        <Reveal>
          <div className="aero-section-head">
            <h2>Projects</h2>
            {profile.github ? (
              <a
                className="aero-btn aero-btn-secondary"
                href={`https://github.com/${profile.github}`}
                target="_blank"
                rel="noreferrer"
              >
                @{profile.github} ↗
              </a>
            ) : null}
          </div>
        </Reveal>

        <Reveal delay={80}>
          <ul className="project-grid">
            {parsedProjects.map((project) => {
              const githubRepoUrl =
                project.repoUrl ||
                (project.url.includes("github.com") ? project.url : null);

              return (
                <TiltCard key={project.name} as="li" className="project-card">
                  <ProjectMedia project={project} basePath={basePath} />

                  <div className="project-card-body">
                    <div className="project-card-top">
                      <h3 className="project-card-title">{project.name}</h3>
                      {project.dateRange ? (
                        <span className="project-card-date">
                          {project.dateRange}
                        </span>
                      ) : null}
                    </div>

                    {githubRepoUrl ? (
                      <div className="project-card-commit-row">
                        <GithubCommitTicker
                          repoUrl={githubRepoUrl}
                          fallback={cachedCommits[githubRepoUrl]}
                        />
                      </div>
                    ) : null}

                    {project.tags.length > 0 ? (
                      <ul
                        className="project-tags"
                        aria-label="Technologies used"
                      >
                        {project.tags.map((tag) => (
                          <li key={tag} className="project-tag">
                            {tag}
                          </li>
                        ))}
                      </ul>
                    ) : null}

                    <p className="project-card-desc">{project.description}</p>

                    <div className="project-card-footer">
                      <a
                        className="project-card-link"
                        href={project.url}
                        target="_blank"
                        rel="noreferrer"
                      >
                        View project ↗
                      </a>
                    </div>
                  </div>
                </TiltCard>
              );
            })}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
