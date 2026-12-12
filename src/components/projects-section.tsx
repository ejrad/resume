import { GithubCommitTicker } from "@/components/github-commit-ticker";
import { RobloxPlayerTicker } from "@/components/roblox-player-ticker";
import { parseProject } from "@/lib/projects";
import type { Profile, RobloxDataMap } from "@/lib/types";

export function ProjectsSection({
  profile,
  robloxData = {},
}: {
  profile: Profile;
  robloxData?: RobloxDataMap;
}) {
  const projects = profile.projects || [];
  if (projects.length === 0) return null;

  const parsedProjects = projects.map(parseProject);

  return (
    <section id="projects" className="aero-band aero-band-projects">
      <div className="aero-band-inner">
        <div className="aero-section-head">
          <h2>Projects</h2>
          {profile.github ? (
            <a
              className="aero-btn aero-btn-secondary"
              href={`https://github.com/${profile.github}`}
              target="_blank"
              rel="noreferrer"
            >
              @{profile.github}
            </a>
          ) : null}
        </div>

        <ul className="project-grid">
          {parsedProjects.map((project) => {
            const githubRepoUrl =
              project.repoUrl ||
              (project.url.includes("github.com") ? project.url : null);

            return (
              <li key={project.name} className="project-card">
                <div className="project-card-top">
                  <h3 className="project-card-title">{project.name}</h3>
                  {project.dateRange ? (
                    <span className="project-card-date">{project.dateRange}</span>
                  ) : null}
                </div>

                {githubRepoUrl ? (
                  <div className="project-card-commit-row">
                    <GithubCommitTicker repoUrl={githubRepoUrl} />
                  </div>
                ) : project.url.includes("roblox.com/games/") ? (
                  <div className="project-card-commit-row">
                    <RobloxPlayerTicker
                      gameUrl={project.url}
                      universeId={project.robloxUniverseId}
                      initialPeak={
                        project.robloxUniverseId
                          ? robloxData[project.robloxUniverseId]
                          : undefined
                      }
                      githubRepo={
                        profile.github ? `${profile.github}/resume` : undefined
                      }
                    />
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
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
