import { GithubCommitTicker } from "@/components/github-commit-ticker";
import { Reveal } from "@/components/reveal";
import { ScrambleText } from "@/components/scramble-text";
import { TiltCard } from "@/components/tilt-card";
import { parseProject } from "@/lib/projects";
import type { Profile } from "@/lib/types";

export function ProjectsSection({
  profile,
}: {
  profile: Profile;
}) {
  const projects = profile.projects || [];
  if (projects.length === 0) return null;

  const parsedProjects = projects.map(parseProject);

  return (
    <section id="projects" className="aero-band aero-band-projects">
      <div className="aero-band-inner">
        <Reveal>
          <div className="aero-section-head">
            <h2>
              <ScrambleText text="Projects" />
            </h2>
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
            {parsedProjects.map((project, idx) => {
              const githubRepoUrl =
                project.repoUrl ||
                (project.url.includes("github.com") ? project.url : null);

              return (
                <TiltCard key={project.name} as="li" className="project-card">
                  <div className="project-card-top">
                    <h3 className="project-card-title">
                      <ScrambleText text={project.name} delay={idx * 60} />
                    </h3>
                    {project.dateRange ? (
                      <span className="project-card-date">{project.dateRange}</span>
                    ) : null}
                  </div>

                  {githubRepoUrl ? (
                    <div className="project-card-commit-row">
                      <GithubCommitTicker repoUrl={githubRepoUrl} />
                    </div>
                  ) : null}

                  {project.tags.length > 0 ? (
                    <ul className="project-tags" aria-label="Technologies used">
                      {project.tags.map((tag) => (
                        <li key={tag} className="project-tag">
                          {tag}
                        </li>
                      ))}
                    </ul>
                  ) : null}

                  <p className="project-card-desc">
                    <ScrambleText
                      text={project.description}
                      delay={idx * 60 + 80}
                      charMs={14}
                    />
                  </p>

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
                </TiltCard>
              );
            })}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
