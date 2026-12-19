#!/usr/bin/env node
/**
 * Refresh TryHackMe stats into data/thm.json and sync room art to public/rooms.
 *
 *   npm run update
 *   npm run update:demo
 */

import { readFileSync, writeFileSync, mkdirSync, existsSync, cpSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  fetchBadgeStats,
  fetchCompletedRooms,
  fetchPublicProfile,
  isConfigured,
  materializeRoomImages,
  writeRoomCardSvg,
} from "./lib/thm.mjs";
import { refreshCommits } from "./lib/commits.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PROFILE_PATH = path.join(ROOT, "config/profile.json");
const CACHE_PATH = path.join(ROOT, "data/thm.json");
const DEMO_PATH = path.join(ROOT, "data/thm.demo.json");
const ASSETS_ROOMS = path.join(ROOT, "assets/rooms");
const PUBLIC_ROOMS = path.join(ROOT, "public/rooms");

function log(...a) {
  console.log("[resume]", ...a);
}

function loadJson(p) {
  return JSON.parse(readFileSync(p, "utf8"));
}

function saveJson(p, data) {
  mkdirSync(path.dirname(p), { recursive: true });
  writeFileSync(p, JSON.stringify(data, null, 2) + "\n");
}

function ensureDemoRoomAssets(rooms) {
  mkdirSync(ASSETS_ROOMS, { recursive: true });
  return rooms.map((room) => {
    const svgRel = `assets/rooms/${room.code}.svg`;
    const svgAbs = path.join(ROOT, svgRel);
    if (!existsSync(svgAbs)) writeRoomCardSvg(svgAbs, room);
    return { ...room, localImage: svgRel };
  });
}

function syncPublicRooms() {
  mkdirSync(PUBLIC_ROOMS, { recursive: true });
  if (!existsSync(ASSETS_ROOMS)) return;
  for (const name of readdirSync(ASSETS_ROOMS)) {
    cpSync(path.join(ASSETS_ROOMS, name), path.join(PUBLIC_ROOMS, name));
  }
  log("synced", readdirSync(PUBLIC_ROOMS).length, "room assets → public/rooms");
}

async function fetchLive(profile) {
  const thm = profile.tryhackme;
  let stats = {
    streak: "—",
    rank: null,
    badges: null,
    completedRooms: null,
    level: null,
    profileImage: null,
  };

  try {
    const profileData = await fetchPublicProfile(thm.username);
    stats = {
      streak: profileData.streak,
      rank: profileData.rank,
      badges: profileData.badges,
      completedRooms: profileData.completedRooms,
      level: profileData.level,
      profileImage: profileData.profileImage,
    };
    log("public-profile ok — streak", stats.streak, "rooms", stats.completedRooms);
    if (profileData.userPublicId) log("userPublicId", profileData.userPublicId);
    if (profileData.userHash) log("userHash", profileData.userHash);
  } catch (e) {
    log("public-profile failed:", e.message);
    if (thm.userPublicId) {
      try {
        stats = { ...stats, ...(await fetchBadgeStats(thm.userPublicId)) };
        log("badge stats ok");
      } catch (e2) {
        log("badge stats failed:", e2.message);
      }
    }
  }

  let rooms = [];
  try {
    rooms = await fetchCompletedRooms({
      username: thm.username,
      userHash: thm.userHash || undefined,
    });
    rooms = await materializeRoomImages(rooms, ASSETS_ROOMS);
    log("rooms fetched:", rooms.length);
  } catch (e) {
    log("rooms fetch skipped:", e.message);
  }

  return {
    live: true,
    username: thm.username,
    fetchedAt: new Date().toISOString(),
    stats,
    rooms,
    recentRooms: rooms,
  };
}

async function main() {
  const forceDemo = process.argv.includes("--demo");
  const profile = loadJson(PROFILE_PATH);

  let thm;
  if (forceDemo || !isConfigured(profile.tryhackme)) {
    log(forceDemo ? "demo mode" : "TryHackMe not configured — using demo cache");
    thm = loadJson(DEMO_PATH);
    thm.live = false;
    const demoRooms = ensureDemoRoomAssets(thm.rooms || thm.recentRooms || []);
    thm.rooms = demoRooms;
    thm.recentRooms = demoRooms;
  } else {
    try {
      log("fetching TryHackMe for", profile.tryhackme.username);
      thm = await fetchLive(profile);
      if (!thm.rooms?.length && existsSync(CACHE_PATH)) {
        const prev = loadJson(CACHE_PATH);
        thm.rooms = prev.rooms || prev.recentRooms || [];
        thm.recentRooms = thm.rooms;
        log("kept previous rooms (live rooms empty)");
      }
    } catch (e) {
      log("live fetch failed:", e.message);
      if (existsSync(CACHE_PATH)) {
        thm = loadJson(CACHE_PATH);
        thm.live = false;
        log("fell back to data/thm.json");
      } else {
        thm = loadJson(DEMO_PATH);
        thm.live = false;
        const demoRooms = ensureDemoRoomAssets(thm.rooms || thm.recentRooms || []);
        thm.rooms = demoRooms;
        thm.recentRooms = demoRooms;
        log("fell back to demo data");
      }
    }
  }

  saveJson(CACHE_PATH, thm);
  syncPublicRooms();
  log("wrote data/thm.json");
  log("streak:", thm.stats?.streak, "| rooms:", (thm.rooms || thm.recentRooms || []).length);

  if (!forceDemo) {
    await refreshCommits({ rootDir: ROOT, log });
  }
}

main().catch((err) => {
  console.error("[resume] fatal:", err);
  process.exit(1);
});
