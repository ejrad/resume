"use client";

import { useState, useSyncExternalStore } from "react";
import { ChevronDown } from "lucide-react";
import { roomImageSrc } from "@/lib/data";
import type { ThmRoom } from "@/lib/types";

const emptySubscribe = () => () => {};
const INITIAL_VISIBLE = 8;

const FEATURED_ROOM_ORDER = [
  "soc l1 alert triage",
  "soc l1 alert reporting",
  "soc workbooks and lookups",
  "soc metrics and objectives",
  "exploring wazuh",
  "introduction to siem",
  "introduction to edr",
  "soc role in blue team",
];

function prioritizeRooms(rooms: ThmRoom[]): ThmRoom[] {
  const rank = (title: string) => {
    const idx = FEATURED_ROOM_ORDER.indexOf(title.trim().toLowerCase());
    return idx === -1 ? FEATURED_ROOM_ORDER.length : idx;
  };
  return [...rooms].sort((a, b) => rank(a.title) - rank(b.title));
}

/** Client-only grid so Next does not preload every room image on first paint. */
export function RoomGrid({
  rooms,
  basePath = "",
}: {
  rooms: ThmRoom[];
  basePath?: string;
}) {
  const [expanded, setExpanded] = useState(false);
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  if (!mounted) {
    return <p className="muted">Loading rooms…</p>;
  }

  if (rooms.length === 0) {
    return <p className="muted">No rooms yet — the next sync will land here.</p>;
  }

  const orderedRooms = prioritizeRooms(rooms);
  const canExpand = orderedRooms.length > INITIAL_VISIBLE;
  const visibleRooms =
    expanded || !canExpand ? orderedRooms : orderedRooms.slice(0, INITIAL_VISIBLE);

  return (
    <div className="room-grid-wrap">
      <ul className="room-list">
        {visibleRooms.map((room, idx) => (
          <li
            key={room.code}
            style={
              idx >= INITIAL_VISIBLE
                ? { animationDelay: `${Math.min(idx - INITIAL_VISIBLE, 8) * 30}ms` }
                : undefined
            }
          >
            <a href={room.url} target="_blank" rel="noreferrer">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={roomImageSrc(room, basePath)}
                alt=""
                loading="lazy"
                decoding="async"
                draggable={false}
              />
              <span>{room.title}</span>
            </a>
          </li>
        ))}
      </ul>

      {canExpand ? (
        <button
          type="button"
          className={`aero-btn aero-btn-secondary expand-btn${expanded ? " is-expanded" : ""}`}
          onClick={() => setExpanded((v) => !v)}
          aria-expanded={expanded}
        >
          <span>
            {expanded ? "Show fewer" : `Show all ${rooms.length} rooms`}
          </span>
          <ChevronDown size={16} className="expand-chevron" aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
}
