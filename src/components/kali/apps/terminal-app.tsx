"use client";

import { useState, type FormEvent } from "react";
import type { Profile } from "@/lib/types";

type TerminalEntry = {
  id: number;
  cmd: string;
  lines: string[];
};

export function TerminalApp({
  profile,
  onOpenWindow,
}: {
  profile: Profile;
  onOpenWindow: (id: string) => void;
}) {
  const [input, setInput] = useState("");
  const [history, setHistory] = useState<TerminalEntry[]>(() => [
    {
      id: 1,
      cmd: "whoami && cat ~/summary.txt",
      lines: [
        `${profile.name} — ${profile.tagline}`,
        profile.summary,
        "",
        "Type 'help' for commands, or click any desktop icon.",
      ],
    },
  ]);

  const runCommand = (raw: string) => {
    const cmd = raw.trim();
    if (!cmd) return;
    const lower = cmd.toLowerCase();

    if (lower === "clear") {
      setHistory([]);
      return;
    }

    let lines: string[] = [];
    if (lower === "help") {
      lines = [
        "Available commands:",
        "  whoami        Show bio and tagline",
        "  skills        List technical skills & certs",
        "  education     Show JMU education & CTFs",
        "  open resume   Open Resume PDF window",
        "  open thm      Open TryHackMe Practice window",
        "  open projects Open Projects window",
        "  open contact  Open Contact window",
        "  clear         Clear terminal output",
      ];
    } else if (lower === "whoami") {
      lines = [`${profile.name} (${profile.location})`, profile.tagline, profile.summary];
    } else if (lower === "skills") {
      lines = Object.entries(profile.skills).map(
        ([group, items]) => `${group}: ${items.join(", ")}`
      );
    } else if (lower === "education") {
      lines = profile.education.flatMap((ed) => [
        `${ed.school} (${ed.dates})`,
        `  ${ed.detail}`,
      ]);
    } else if (lower === "open resume") {
      onOpenWindow("resume");
      lines = ["Launching ErnestRadayResume.pdf..."];
    } else if (lower === "open thm" || lower === "open practice") {
      onOpenWindow("tryhackme");
      lines = ["Launching TryHackMe Practice..."];
    } else if (lower === "open projects") {
      onOpenWindow("projects");
      lines = ["Launching Projects..."];
    } else if (lower === "open contact") {
      onOpenWindow("contact");
      lines = ["Launching Contact..."];
    } else {
      lines = [`zsh: command not found: ${cmd}. Try 'help'.`];
    }

    setHistory((prev) => [...prev, { id: Date.now(), cmd, lines }]);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    runCommand(input);
    setInput("");
  };

  return (
    <div className="kali-terminal">
      <div className="kali-term-quickbar">
        <button type="button" onClick={() => runCommand("skills")}>
          skills
        </button>
        <button type="button" onClick={() => runCommand("education")}>
          education
        </button>
        <button type="button" onClick={() => onOpenWindow("resume")}>
          open resume
        </button>
        <button type="button" onClick={() => onOpenWindow("tryhackme")}>
          open thm
        </button>
        <button type="button" onClick={() => onOpenWindow("projects")}>
          open projects
        </button>
      </div>

      <div className="kali-term-output">
        {history.map((entry) => (
          <div key={entry.id} className="kali-term-block">
            <div className="kali-term-prompt-line">
              <span className="kali-prompt-user">ejrad@kali</span>
              <span className="kali-prompt-sep">:</span>
              <span className="kali-prompt-path">~</span>
              <span className="kali-prompt-dollar">$</span>{" "}
              <span className="kali-prompt-cmd">{entry.cmd}</span>
            </div>
            {entry.lines.map((line, i) => (
              <div key={i} className="kali-term-line">
                {line || "\u00A0"}
              </div>
            ))}
          </div>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="kali-term-input-row">
        <span className="kali-prompt-user">ejrad@kali</span>
        <span className="kali-prompt-sep">:</span>
        <span className="kali-prompt-path">~</span>
        <span className="kali-prompt-dollar">$</span>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="type a command (e.g. help, skills)..."
          aria-label="Terminal command input"
          className="kali-term-input"
          autoComplete="off"
          spellCheck={false}
        />
      </form>
    </div>
  );
}
