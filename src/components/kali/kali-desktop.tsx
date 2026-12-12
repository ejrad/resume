"use client";

import { useEffect, useState, type ReactNode } from "react";
import {
  FileText,
  FolderGit2,
  Mail,
  Shield,
  Terminal,
  Wifi,
} from "lucide-react";
import type { Profile, RobloxDataMap, ThmData } from "@/lib/types";
import { ContactApp } from "./apps/contact-app";
import { ProjectsApp } from "./apps/projects-app";
import { ResumeApp } from "./apps/resume-app";
import { TerminalApp } from "./apps/terminal-app";
import { TryHackMeApp } from "./apps/tryhackme-app";
import { DesktopWindow, type WindowPosition } from "./desktop-window";

type AppId = "terminal" | "resume" | "tryhackme" | "projects" | "contact";

type AppConfig = {
  id: AppId;
  desktopLabel: string;
  windowTitle: string;
  icon: ReactNode;
  defaultPos: WindowPosition;
};

const APP_CONFIGS: AppConfig[] = [
  {
    id: "terminal",
    desktopLabel: "about.sh",
    windowTitle: "ejrad@kali: ~",
    icon: <Terminal size={15} />,
    defaultPos: { x: 148, y: 68, w: 660, h: 410 },
  },
  {
    id: "resume",
    desktopLabel: "Resume.pdf",
    windowTitle: "ErnestRadayResume.pdf — Document Viewer",
    icon: <FileText size={15} />,
    defaultPos: { x: 190, y: 54, w: 780, h: 560 },
  },
  {
    id: "tryhackme",
    desktopLabel: "TryHackMe",
    windowTitle: "TryHackMe — Practice Trail",
    icon: <Shield size={15} />,
    defaultPos: { x: 170, y: 82, w: 760, h: 520 },
  },
  {
    id: "projects",
    desktopLabel: "Projects",
    windowTitle: "Projects — ~/workspace",
    icon: <FolderGit2 size={15} />,
    defaultPos: { x: 210, y: 66, w: 800, h: 540 },
  },
  {
    id: "contact",
    desktopLabel: "Contact",
    windowTitle: "Contact — Network & Links",
    icon: <Mail size={15} />,
    defaultPos: { x: 250, y: 110, w: 460, h: 340 },
  },
];

type WindowState = {
  open: boolean;
  minimized: boolean;
  maximized: boolean;
  z: number;
  pos: WindowPosition;
};

const clockFormatter = new Intl.DateTimeFormat("en-US", {
  weekday: "short",
  month: "short",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
  timeZone: "America/New_York",
});

export function KaliDesktop({
  profile,
  thm,
  robloxData,
  basePath = "",
}: {
  profile: Profile;
  thm: ThmData;
  robloxData: RobloxDataMap;
  basePath?: string;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [clock, setClock] = useState("");
  const [topZ, setTopZ] = useState(10);
  const [activeId, setActiveId] = useState<AppId | null>("terminal");

  const [windows, setWindows] = useState<Record<AppId, WindowState>>(() => {
    const initial = {} as Record<AppId, WindowState>;
    for (const cfg of APP_CONFIGS) {
      initial[cfg.id] = {
        open: cfg.id === "terminal",
        minimized: false,
        maximized: false,
        z: cfg.id === "terminal" ? 10 : 1,
        pos: cfg.defaultPos,
      };
    }
    return initial;
  });

  useEffect(() => {
    const tick = () => setClock(clockFormatter.format(new Date()));
    const initFrame = requestAnimationFrame(tick);
    const id = setInterval(tick, 15000);
    return () => {
      cancelAnimationFrame(initFrame);
      clearInterval(id);
    };
  }, []);

  const focusWindow = (id: string) => {
    const appId = id as AppId;
    const nextZ = topZ + 1;
    setTopZ(nextZ);
    setActiveId(appId);
    setWindows((prev) => ({
      ...prev,
      [appId]: { ...prev[appId], z: nextZ, minimized: false },
    }));
  };

  const openWindow = (id: string) => {
    const appId = id as AppId;
    const nextZ = topZ + 1;
    setTopZ(nextZ);
    setActiveId(appId);
    setMenuOpen(false);
    setWindows((prev) => ({
      ...prev,
      [appId]: { ...prev[appId], open: true, minimized: false, z: nextZ },
    }));
  };

  const closeWindow = (id: string) => {
    const appId = id as AppId;
    setWindows((prev) => ({
      ...prev,
      [appId]: { ...prev[appId], open: false, minimized: false },
    }));
    if (activeId === appId) setActiveId(null);
  };

  const minimizeWindow = (id: string) => {
    const appId = id as AppId;
    setWindows((prev) => ({
      ...prev,
      [appId]: { ...prev[appId], minimized: true },
    }));
    if (activeId === appId) setActiveId(null);
  };

  const toggleMaximize = (id: string) => {
    const appId = id as AppId;
    const nextZ = topZ + 1;
    setTopZ(nextZ);
    setActiveId(appId);
    setWindows((prev) => ({
      ...prev,
      [appId]: {
        ...prev[appId],
        maximized: !prev[appId].maximized,
        z: nextZ,
      },
    }));
  };

  const moveWindow = (id: string, x: number, y: number) => {
    const appId = id as AppId;
    setWindows((prev) => ({
      ...prev,
      [appId]: { ...prev[appId], pos: { ...prev[appId].pos, x, y } },
    }));
  };

  const renderAppContent = (id: AppId) => {
    switch (id) {
      case "terminal":
        return <TerminalApp profile={profile} onOpenWindow={openWindow} />;
      case "resume":
        return <ResumeApp profile={profile} basePath={basePath} />;
      case "tryhackme":
        return (
          <TryHackMeApp profile={profile} thm={thm} basePath={basePath} />
        );
      case "projects":
        return <ProjectsApp profile={profile} robloxData={robloxData} />;
      case "contact":
        return <ContactApp profile={profile} />;
    }
  };

  const openList = APP_CONFIGS.filter((cfg) => windows[cfg.id].open);

  return (
    <div className="kali-desktop" onClick={() => menuOpen && setMenuOpen(false)}>
      {/* Top Xfce Panel */}
      <header className="kali-panel">
        <div className="kali-panel-left">
          <div className="kali-menu-wrap" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className={`kali-apps-btn${menuOpen ? " is-open" : ""}`}
              onClick={() => setMenuOpen((o) => !o)}
              aria-expanded={menuOpen}
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M4 17c3.5-1 5.5-3.2 6.8-6.2C12 8 14.5 6 18 5c-1.8 2.2-2.2 4.3-1.2 6.5 1 2.2 3 3.2 4.2 3.5-2.3.7-4.5.3-6.2-.9-1.4 2.4-4 4.2-7.8 4.9L4 17z"
                  fill="currentColor"
                />
              </svg>
              <span>Applications</span>
            </button>

            {menuOpen ? (
              <div className="kali-app-menu" role="menu">
                {APP_CONFIGS.map((cfg) => (
                  <button
                    key={cfg.id}
                    type="button"
                    role="menuitem"
                    className="kali-app-menu-item"
                    onClick={() => openWindow(cfg.id)}
                  >
                    <span className="kali-menu-icon">{cfg.icon}</span>
                    <span>{cfg.desktopLabel}</span>
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          <div className="kali-taskbar" aria-label="Open windows">
            {openList.map((cfg) => {
              const win = windows[cfg.id];
              const isCurrent = activeId === cfg.id && !win.minimized;
              return (
                <button
                  key={cfg.id}
                  type="button"
                  className={`kali-task-btn${isCurrent ? " is-active" : ""}${win.minimized ? " is-minimized" : ""}`}
                  onClick={() =>
                    isCurrent ? minimizeWindow(cfg.id) : focusWindow(cfg.id)
                  }
                >
                  <span className="kali-task-icon">{cfg.icon}</span>
                  <span className="kali-task-label">{cfg.desktopLabel}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="kali-panel-right">
          <span className="kali-tray-item" title="Connected">
            <Wifi size={13} />
            <span>eth0</span>
          </span>
          <span className="kali-tray-item kali-tray-user">ejrad@kali</span>
          {clock ? <span className="kali-tray-clock">{clock}</span> : null}
        </div>
      </header>

      {/* Desktop Wallpaper + Icons */}
      <main className="kali-workspace">
        <div className="kali-wallpaper-wm" aria-hidden="true">
          <svg viewBox="0 0 240 160" width="380" height="250" fill="none">
            <polygon
              points="120,10 220,65 185,145 55,145 20,65"
              stroke="rgba(54,123,240,0.14)"
              strokeWidth="1.5"
            />
            <polygon
              points="120,28 195,72 168,132 72,132 45,72"
              stroke="rgba(54,123,240,0.09)"
              strokeWidth="1"
            />
          </svg>
        </div>

        <nav className="kali-icon-grid" aria-label="Desktop icons">
          {APP_CONFIGS.map((cfg) => {
            const isOpen = windows[cfg.id].open && !windows[cfg.id].minimized;
            return (
              <button
                key={cfg.id}
                type="button"
                className={`kali-desktop-icon${isOpen ? " is-open" : ""}`}
                onClick={() => openWindow(cfg.id)}
              >
                <span className="kali-icon-badge">{cfg.icon}</span>
                <span className="kali-icon-label">{cfg.desktopLabel}</span>
              </button>
            );
          })}
        </nav>

        {/* Active Windows */}
        {APP_CONFIGS.map((cfg) => {
          const win = windows[cfg.id];
          if (!win.open || win.minimized) return null;
          return (
            <DesktopWindow
              key={cfg.id}
              id={cfg.id}
              title={cfg.windowTitle}
              icon={cfg.icon}
              zIndex={win.z}
              isActive={activeId === cfg.id}
              isMaximized={win.maximized}
              position={win.pos}
              onFocus={focusWindow}
              onClose={closeWindow}
              onMinimize={minimizeWindow}
              onToggleMaximize={toggleMaximize}
              onMove={moveWindow}
            >
              {renderAppContent(cfg.id)}
            </DesktopWindow>
          );
        })}
      </main>
    </div>
  );
}
