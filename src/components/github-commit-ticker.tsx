"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { fetchLatestCommit, formatTimeAgo, type CommitInfo } from "@/lib/github";
import type { CachedCommit } from "@/lib/types";

const emptySubscribe = () => () => {};
const commitCache = new Map<string, CommitInfo>();

export function GithubCommitTicker({
  repoUrl,
  fallback,
}: {
  repoUrl: string;
  fallback?: CachedCommit;
}) {
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const [commit, setCommit] = useState<CommitInfo | null>(() => {
    const cached = commitCache.get(repoUrl);
    if (cached) return cached;
    if (fallback) return { ...fallback, timeAgo: "" };
    return null;
  });
  const [loading, setLoading] = useState(!commitCache.has(repoUrl) && !fallback);
  const [isOverflowing, setIsOverflowing] = useState(false);

  const viewportRef = useRef<HTMLSpanElement>(null);
  const measureRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let isMounted = true;
    if (commitCache.has(repoUrl)) {
      return;
    }

    fetchLatestCommit(repoUrl).then((info) => {
      if (!isMounted) return;
      if (info) {
        commitCache.set(repoUrl, info);
        setCommit(info);
      } else if (fallback) {
        const resolved: CommitInfo = {
          ...fallback,
          timeAgo: fallback.date ? formatTimeAgo(fallback.date) : "",
        };
        commitCache.set(repoUrl, resolved);
        setCommit(resolved);
      }
      setLoading(false);
    });

    return () => {
      isMounted = false;
    };
  }, [repoUrl, fallback]);

  useEffect(() => {
    const viewport = viewportRef.current;
    const measure = measureRef.current;
    if (!viewport || !measure || !commit) return;

    const checkOverflow = () => {
      setIsOverflowing(measure.scrollWidth > viewport.clientWidth + 1);
    };

    checkOverflow();

    const observer = new ResizeObserver(checkOverflow);
    observer.observe(viewport);
    return () => observer.disconnect();
  }, [commit]);

  if (loading) {
    return (
      <span className="aero-commit-ticker aero-commit-ticker-loading" aria-label="Loading latest commit">
        <span className="aero-ticker-text">Syncing latest commit...</span>
      </span>
    );
  }

  if (!commit) return null;

  const displayTimeAgo = mounted
    ? commit.timeAgo || (commit.date ? formatTimeAgo(commit.date) : "")
    : "";

  return (
    <a
      href={commit.url}
      target="_blank"
      rel="noreferrer"
      className="aero-commit-ticker"
      title={`Latest commit (${commit.shortSha}): "${commit.message}"`}
    >
      <span ref={viewportRef} className="aero-ticker-viewport">
        <span
          className={`aero-ticker-track${isOverflowing ? " aero-ticker-track--scrolling" : ""}`}
        >
          <span ref={measureRef} className="aero-ticker-msg">
            {commit.message}
          </span>
          {isOverflowing ? (
            <span className="aero-ticker-msg" aria-hidden="true">
              {commit.message}
            </span>
          ) : null}
        </span>
      </span>
      {displayTimeAgo ? (
        <span className="aero-ticker-time">{displayTimeAgo}</span>
      ) : null}
    </a>
  );
}
