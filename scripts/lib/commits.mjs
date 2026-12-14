import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

export function parseGitHubRepo(url) {
  try {
    const parsed = new URL(url);
    if (!parsed.hostname.includes("github.com")) return null;
    const parts = parsed.pathname.split("/").filter(Boolean);
    if (parts.length >= 2) {
      return { owner: parts[0], repo: parts[1].replace(/\.git$/, "") };
    }
  } catch {
    return null;
  }
  return null;
}

export async function fetchLatestCommit(repoUrl, token = process.env.GITHUB_TOKEN) {
  const parsed = parseGitHubRepo(repoUrl);
  if (!parsed) return null;

  const headers = {
    Accept: "application/vnd.github.v3+json",
    "User-Agent": "ejrad-resume-updater",
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  try {
    const res = await fetch(
      `https://api.github.com/repos/${parsed.owner}/${parsed.repo}/commits?per_page=15`,
      { headers }
    );
    if (!res.ok) return null;
    const data = await res.json();
    if (!Array.isArray(data) || data.length === 0) return null;

    const commitData =
      data.find((item) => {
        const login = item.author?.login?.toLowerCase() || "";
        const authorType = item.author?.type || "";
        const name = item.commit?.author?.name?.toLowerCase() || "";
        const msg = item.commit?.message || "";
        return (
          authorType !== "Bot" &&
          !login.includes("github-actions") &&
          !name.includes("github-actions") &&
          !msg.startsWith("chore: refresh TryHackMe data") &&
          !msg.startsWith("chore: refresh portfolio data")
        );
      }) || data[0];

    const sha = commitData.sha || "";
    return {
      sha,
      shortSha: sha.slice(0, 7),
      message: commitData.commit?.message?.split("\n")[0] || "",
      date: commitData.commit?.author?.date || "",
      url: commitData.html_url || repoUrl,
      authorName: commitData.commit?.author?.name || "",
    };
  } catch {
    return null;
  }
}

export async function refreshCommits({ rootDir, log = console.log } = {}) {
  const root = rootDir || path.resolve(".");
  const profilePath = path.join(root, "config/profile.json");
  const commitsPath = path.join(root, "data/commits.json");

  const profile = JSON.parse(readFileSync(profilePath, "utf8"));
  const prev = existsSync(commitsPath)
    ? JSON.parse(readFileSync(commitsPath, "utf8"))
    : {};

  const next = {};
  const projects = profile.projects || [];

  for (const project of projects) {
    if (!project.showCommitTicker) continue;
    const repoUrl =
      project.repoUrl ||
      (project.url && project.url.includes("github.com") ? project.url : null);
    if (!repoUrl) continue;

    const live = await fetchLatestCommit(repoUrl);
    if (live) {
      next[repoUrl] = live;
      log("commit ok:", repoUrl, live.shortSha);
    } else if (prev[repoUrl]) {
      next[repoUrl] = prev[repoUrl];
      log("commit fallback:", repoUrl, prev[repoUrl].shortSha);
    } else {
      log("commit unavailable:", repoUrl);
    }
  }

  mkdirSync(path.dirname(commitsPath), { recursive: true });
  writeFileSync(commitsPath, JSON.stringify(next, null, 2) + "\n");
  log("wrote data/commits.json —", Object.keys(next).length, "repos");
  return next;
}
