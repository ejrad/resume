"use client";

import { ExternalLink } from "lucide-react";
import { GithubCommitTicker } from "@/components/github-commit-ticker";
import { RobloxPlayerTicker } from "@/components/roblox-player-ticker";
import { parseProject } from "@/lib/projects";
import type { Profile, RobloxDataMap } from "@/lib/types";

export function ProjectsApp({
  profile,
  robloxData = {},
}: {
  profile: Profile;
  robloxData?: RobloxDataMap;
}) {
  const projects = profile.projects || [];
  const parsedProjects = projects.map(parseProject);

  return (
    <div className="kali-app-pad">
      <div className="kali-app-header">
        <div>
          <h2 className="kali-app-title">Projects</h2>
          <p className="kali-muted">Currently building & shipped work</p>
        </div>
        {profile.github ? (
          <a
            className="kali-btn kali-btn-primary"
            href={`https://github.com/${profile.github}`}
            target="_blank"
            rel="noreferrer"
          >
            @{profile.github}
            <ExternalLink size={13} />
          </a>
        ) : null}
      </div>

      <ul className="kali-project-grid">
        {parsedProjects.map((project) => {
          const githubRepoUrl =
            project.repoUrl ||
            (project.url.includes("github.com") ? project.url : null);

          return (
            <li key={project.name} className="kali-project-card">
              <div className="kali-project-head">
                <h3>{project.name}</h3>
                {project.dateRange ? (
                  <span className="kali-date-badge">{project.dateRange}</span>
                ) : null}
              </div>

              {githubRepoUrl ? (
                <div className="kali-ticker-row">
                  <GithubCommitTicker repoUrl={githubRepoUrl} />
                </div>
              ) : project.url.includes("roblox.com/games/") ? (
                <div className="kali-ticker-row">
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
                <ul className="kali-tags">
                  {project.tags.map((tag) => (
                    <li key={tag}>{tag}</li>
                  ))}
                </ul>
              ) : null}

              <p className="kali-project-desc">{project.description}</p>

              <div className="kali-project-foot">
                <a
                  className="kali-btn"
                  href={project.url}
                  target="_blank"
                  rel="noreferrer"
                >
                  View project
                  <ExternalLink size={13} />
                </a>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
