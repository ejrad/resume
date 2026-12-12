"use client";

import { useEffect, useState, type ReactNode } from "react";
import { FolderGit2, Mail, Shield, Terminal } from "lucide-react";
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

function PdfDocumentIcon() {
  return (
    <svg viewBox="0 0 64 64" width="44" height="44" aria-hidden="true">
      <path
        d="M14 4h26l14 14v38a4 4 0 0 1-4 4H14a4 4 0 0 1-4-4V8a4 4 0 0 1 4-4z"
        fill="#f1f5f9"
      />
      <path d="M40 4v14h14L40 4z" fill="#cbd5e1" />
      <rect x="6" y="28" width="44" height="20" rx="3" fill="#e11d48" />
      <text
        x="28"
        y="42"
        textAnchor="middle"
        fill="#ffffff"
        fontSize="13"
        fontWeight="800"
        fontFamily="system-ui, sans-serif"
      >
        PDF
      </text>
    </svg>
  );
}

const APP_CONFIGS: AppConfig[] = [
  {
    id: "terminal",
    desktopLabel: "about.sh",
    windowTitle: "ejrad@kali: ~",
    icon: <Terminal size={14} />,
    defaultPos: { x: 148, y: 56, w: 660, h: 420 },
  },
  {
    id: "resume",
    desktopLabel: "Resume.pdf",
    windowTitle: "ErnestRadayResume.pdf",
    icon: <PdfDocumentIcon />,
    defaultPos: { x: 170, y: 42, w: 860, h: 640 },
  },
  {
    id: "tryhackme",
    desktopLabel: "TryHackMe",
    windowTitle: "TryHackMe — Practice",
    icon: <Shield size={14} />,
    defaultPos: { x: 160, y: 74, w: 760, h: 520 },
  },
  {
    id: "projects",
    desktopLabel: "Projects",
    windowTitle: "Projects — ~/workspace",
    icon: <FolderGit2 size={14} />,
    defaultPos: { x: 200, y: 60, w: 780, h: 540 },
  },
  {
    id: "contact",
    desktopLabel: "Contact",
    windowTitle: "Contact",
    icon: <Mail size={14} />,
    defaultPos: { x: 240, y: 100, w: 440, h: 320 },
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

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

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
                width="14"
                height="14"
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
          {clock ? <span className="kali-tray-clock">{clock}</span> : null}
        </div>
      </header>

      <main className="kali-workspace">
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
                <span className="kali-icon-glyph">{cfg.icon}</span>
                <span className="kali-icon-label">{cfg.desktopLabel}</span>
              </button>
            );
          })}
        </nav>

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
