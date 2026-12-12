import { CountUp } from "@/components/count-up";
import { Reveal } from "@/components/reveal";
import { RoomGrid } from "@/components/room-grid";
import { ScrambleText } from "@/components/scramble-text";
import { TiltCard } from "@/components/tilt-card";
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
  const numericRank =
    typeof thm.stats.rank === "number" ? thm.stats.rank : null;

  return (
    <section id="tryhackme" className="aero-band">
      <div className="aero-band-inner">
        <Reveal>
          <div className="aero-section-head">
            <h2>
              <ScrambleText text="TryHackMe Practice" />
            </h2>
            {thmUser ? (
              <a
                className="aero-btn aero-btn-secondary"
                href={`https://tryhackme.com/p/${thmUser}`}
                target="_blank"
                rel="noreferrer"
              >
                @{thmUser} ↗
              </a>
            ) : null}
          </div>

          <ul className="thm-stats">
            <TiltCard as="li">
              <dl>
                <dt>
                  <ScrambleText text="Global Rank" />
                </dt>
                <dd>
                  {numericRank != null ? (
                    <CountUp value={numericRank} prefix="#" />
                  ) : (
                    thm.stats.rank ?? "—"
                  )}
                </dd>
              </dl>
            </TiltCard>
            <TiltCard as="li">
              <dl>
                <dt>
                  <ScrambleText text="Completed Rooms" delay={60} />
                </dt>
                <dd>
                  <CountUp value={roomCount} />
                </dd>
              </dl>
            </TiltCard>
            <TiltCard as="li">
              <dl>
                <dt>
                  <ScrambleText text="Level" delay={120} />
                </dt>
                <dd>
                  {typeof thm.stats.level === "number" ? (
                    <CountUp value={thm.stats.level} />
                  ) : (
                    thm.stats.level ?? "—"
                  )}
                </dd>
              </dl>
            </TiltCard>
          </ul>
        </Reveal>

        <Reveal delay={90}>
          <RoomGrid rooms={rooms} basePath={basePath} />
          <p className="thm-meta">
            {thm.live ? "Live sync" : "Cached data"}
            {thm.fetchedAt ? ` · updated ${formatFetchedAt(thm.fetchedAt)}` : ""}
          </p>
        </Reveal>
      </div>
    </section>
  );
}
