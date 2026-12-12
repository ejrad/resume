"use client";

import { useState, useRef, type FormEvent } from "react";
import type { Profile, ThmData } from "@/lib/types";

type TermLine = {
  id: number;
  cmd?: string;
  lines: string[];
};

const QUICK_COMMANDS = ["whoami", "skills", "experience", "projects", "thm", "clear"];

export function InteractiveTerminal({
  profile,
  thm,
}: {
  profile: Profile;
  thm: ThmData;
}) {
  const [input, setInput] = useState("");
  const [history, setHistory] = useState<TermLine[]>([
    {
      id: 0,
      cmd: "whoami",
      lines: [
        `${profile.name} — ${profile.tagline}`,
        "Focus: Blue Team · Wazuh SIEM · CCDC Intrusion Detection · Linux",
      ],
    },
  ]);
  const nextId = useRef(1);
  const bodyRef = useRef<HTMLDivElement>(null);

  const runCommand = (raw: string) => {
    const cmd = raw.trim().toLowerCase();
    if (!cmd) return;

    if (cmd === "clear") {
      setHistory([]);
      return;
    }

    let lines: string[];
    switch (cmd) {
      case "help":
        lines = [
          "Available commands: whoami, skills, experience, projects, thm, contact, clear",
        ];
        break;
      case "whoami":
        lines = [
          `${profile.name} (${profile.location || "JMU"})`,
          profile.tagline,
          "JMU Cyber Defense Club · NCCDC '27 Intrusion Detection & Logging",
        ];
        break;
      case "skills": {
        const entries = Object.entries(profile.skills || {}).slice(0, 3);
        lines = entries.map(([cat, items]) => `${cat}: ${items.join(", ")}`);
        break;
      }
      case "experience":
        lines = (profile.experience || []).map(
          (e) => `${e.title} (${e.dates}) — ${e.org}`
        );
        break;
      case "projects":
        lines = (profile.projects || []).map(
          (p, i) => `[${i + 1}] ${p.name}`
        );
        break;
      case "thm":
        lines = [
          `TryHackMe @${profile.tryhackme.username}: Rank #${thm.stats.rank ?? "—"} · ${thm.stats.completedRooms ?? 0} rooms · Level ${thm.stats.level ?? "—"}`,
        ];
        break;
      case "contact":
        lines = [
          profile.email ? `Email: ${profile.email}` : "",
          profile.github ? `GitHub: github.com/${profile.github}` : "",
          profile.linkedin ? `LinkedIn: ${profile.linkedin}` : "",
        ].filter(Boolean);
        break;
      default:
        lines = [`command not found: ${cmd}. Try 'help'.`];
    }

    const id = nextId.current++;
    setHistory((prev) => [...prev.slice(-6), { id, cmd, lines }]);
    requestAnimationFrame(() => {
      if (bodyRef.current) {
        bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
      }
    });
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    runCommand(input);
    setInput("");
  };

  return (
    <div className="cyber-term">
      <div className="cyber-term-bar">
        <span className="term-dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span className="term-title">ernest@jmu: ~ (interactive)</span>
      </div>

      <div className="cyber-term-body" ref={bodyRef}>
        {history.map((entry) => (
          <div key={entry.id} className="term-entry">
            {entry.cmd ? (
              <div className="term-cmd-line">
                <span className="term-prompt">$</span> {entry.cmd}
              </div>
            ) : null}
            {entry.lines.map((line, i) => (
              <div key={i} className="term-out-line">
                {line}
              </div>
            ))}
          </div>
        ))}

        <form className="term-input-row" onSubmit={handleSubmit}>
          <span className="term-prompt" aria-hidden="true">
            $
          </span>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="type 'help'"
            aria-label="Terminal command input"
            autoComplete="off"
            spellCheck={false}
          />
        </form>
      </div>

      <div className="term-chips" aria-label="Quick terminal commands">
        {QUICK_COMMANDS.map((cmd) => (
          <button
            key={cmd}
            type="button"
            onClick={() => runCommand(cmd)}
          >
            {cmd}
          </button>
        ))}
      </div>
    </div>
  );
}
