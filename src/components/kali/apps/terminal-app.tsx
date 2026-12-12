"use client";

import { useState, type FormEvent } from "react";
import type { Profile } from "@/lib/types";

type TerminalEntry = {
  id: number;
  cmd: string;
  lines: string[];
};

function KaliPrompt({ cmd }: { cmd?: string }) {
  return (
    <div className="kali-zsh-prompt">
      <div className="kali-zsh-top">
        <span className="kali-zsh-frame">┌──(</span>
        <span className="kali-zsh-user">ejrad㉿kali</span>
        <span className="kali-zsh-frame">)-[</span>
        <span className="kali-zsh-path">~</span>
        <span className="kali-zsh-frame">]</span>
      </div>
      <div className="kali-zsh-bottom">
        <span className="kali-zsh-frame">└─$</span>{" "}
        {cmd !== undefined ? <span className="kali-prompt-cmd">{cmd}</span> : null}
      </div>
    </div>
  );
}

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
      cmd: "./about.sh",
      lines: [
        `${profile.name} — ${profile.tagline}`,
        profile.summary,
        "",
        "Commands: help | skills | education | open resume | open thm | open projects | open contact | clear",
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
      lines = [`zsh: command not found: ${cmd}`];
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
      <div className="kali-term-output">
        {history.map((entry) => (
          <div key={entry.id} className="kali-term-block">
            <KaliPrompt cmd={entry.cmd} />
            {entry.lines.map((line, i) => (
              <div key={i} className="kali-term-line">
                {line || "\u00A0"}
              </div>
            ))}
          </div>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="kali-term-input-wrap">
        <div className="kali-zsh-top">
          <span className="kali-zsh-frame">┌──(</span>
          <span className="kali-zsh-user">ejrad㉿kali</span>
          <span className="kali-zsh-frame">)-[</span>
          <span className="kali-zsh-path">~</span>
          <span className="kali-zsh-frame">]</span>
        </div>
        <div className="kali-term-input-row">
          <span className="kali-zsh-frame">└─$</span>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="help"
            aria-label="Terminal command input"
            className="kali-term-input"
            autoComplete="off"
            spellCheck={false}
          />
        </div>
      </form>
    </div>
  );
}
