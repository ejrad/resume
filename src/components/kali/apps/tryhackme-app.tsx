"use client";

import { ExternalLink } from "lucide-react";
import { RoomGrid } from "@/components/room-grid";
import { formatFetchedAt } from "@/lib/data";
import type { Profile, ThmData } from "@/lib/types";

export function TryHackMeApp({
  profile,
  thm,
  basePath = "",
}: {
  profile: Profile;
  thm: ThmData;
  basePath?: string;
}) {
  const thmUser =
    profile.tryhackme.username && profile.tryhackme.username !== "REPLACE_ME"
      ? profile.tryhackme.username
      : thm.username !== "demo"
        ? thm.username
        : null;

  const rooms = thm.rooms?.length ? thm.rooms : thm.recentRooms || [];
  const roomCount = thm.stats.completedRooms ?? rooms.length ?? 0;
  const rank =
    thm.stats.rank == null
      ? "—"
      : typeof thm.stats.rank === "number"
        ? `#${thm.stats.rank}`
        : String(thm.stats.rank);

  return (
    <div className="kali-app-pad">
      <div className="kali-app-header">
        <div>
          <h2 className="kali-app-title">TryHackMe Practice Trail</h2>
          <p className="kali-muted">
            {thm.live ? "Live sync" : "Cached data"}
            {thm.fetchedAt ? ` · updated ${formatFetchedAt(thm.fetchedAt)}` : ""}
          </p>
        </div>
        {thmUser ? (
          <a
            className="kali-btn kali-btn-primary"
            href={`https://tryhackme.com/p/${thmUser}`}
            target="_blank"
            rel="noreferrer"
          >
            @{thmUser}
            <ExternalLink size={13} />
          </a>
        ) : null}
      </div>

      <ul className="kali-stats-grid">
        <li>
          <span className="kali-stat-label">Rank</span>
          <strong className="kali-stat-val">{rank}</strong>
        </li>
        <li>
          <span className="kali-stat-label">Completed Rooms</span>
          <strong className="kali-stat-val">{roomCount}</strong>
        </li>
        <li>
          <span className="kali-stat-label">Level</span>
          <strong className="kali-stat-val">{thm.stats.level ?? "—"}</strong>
        </li>
      </ul>

      <h3 className="kali-subhead">Completed Rooms ({rooms.length})</h3>
      <RoomGrid rooms={rooms} basePath={basePath} />
    </div>
  );
}
