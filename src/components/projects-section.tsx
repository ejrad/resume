import { GithubCommitTicker } from "@/components/github-commit-ticker";
import { ProjectMedia } from "@/components/project-media";
import { Reveal } from "@/components/reveal";
import { getCommits } from "@/lib/data";
import { parseProject } from "@/lib/projects";
import type { Profile } from "@/lib/types";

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
                <li
                  key={project.name}
                  className={`project-card${project.featured ? " project-card--featured" : ""}`}
                >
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
                </li>
              );
            })}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
