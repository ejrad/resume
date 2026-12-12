import { RoomGrid } from "@/components/room-grid";
import { formatFetchedAt } from "@/lib/data";
import type { Profile, ThmData } from "@/lib/types";

export function TryHackMeSection({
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
    <section id="tryhackme" className="aero-band">
      <div className="aero-band-inner">
        <div className="aero-section-head">
          <h2>Practice</h2>
          {thmUser ? (
            <a
              className="aero-btn aero-btn-secondary"
              href={`https://tryhackme.com/p/${thmUser}`}
              target="_blank"
              rel="noreferrer"
            >
              @{thmUser}
            </a>
          ) : null}
        </div>

        <ul className="thm-stats">
          <li>
            <dl>
              <dt>Rank</dt>
              <dd>{rank}</dd>
            </dl>
          </li>
          <li>
            <dl>
              <dt>Rooms</dt>
              <dd>{roomCount}</dd>
            </dl>
          </li>
          <li>
            <dl>
              <dt>Level</dt>
              <dd>{thm.stats.level ?? "—"}</dd>
            </dl>
          </li>
        </ul>

        <RoomGrid rooms={rooms} basePath={basePath} />

        <p className="thm-meta">
          {thm.live ? "Live sync" : "Cached data"}
          {thm.fetchedAt ? ` · updated ${formatFetchedAt(thm.fetchedAt)}` : ""}
        </p>
      </div>
    </section>
  );
}
