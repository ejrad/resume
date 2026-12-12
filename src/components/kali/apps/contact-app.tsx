"use client";

import { ExternalLink, Mail } from "lucide-react";
import type { Profile } from "@/lib/types";

export function ContactApp({ profile }: { profile: Profile }) {
  return (
    <div className="kali-app-pad">
      <h2 className="kali-app-title">{profile.name}</h2>
      <p className="kali-muted">
        {profile.tagline}
        {profile.location ? ` · ${profile.location}` : ""}
      </p>

      <ul className="kali-contact-list">
        {profile.email ? (
          <li>
            <a href={`mailto:${profile.email}`} className="kali-contact-item">
              <Mail size={16} />
              <span>{profile.email}</span>
            </a>
          </li>
        ) : null}
        {profile.github ? (
          <li>
            <a
              href={`https://github.com/${profile.github}`}
              target="_blank"
              rel="noreferrer"
              className="kali-contact-item"
            >
              <ExternalLink size={16} />
              <span>GitHub (@{profile.github})</span>
            </a>
          </li>
        ) : null}
        {profile.linkedin ? (
          <li>
            <a
              href={profile.linkedin}
              target="_blank"
              rel="noreferrer"
              className="kali-contact-item"
            >
              <ExternalLink size={16} />
              <span>LinkedIn</span>
            </a>
          </li>
        ) : null}
        {profile.tryhackme.username &&
        profile.tryhackme.username !== "REPLACE_ME" ? (
          <li>
            <a
              href={`https://tryhackme.com/p/${profile.tryhackme.username}`}
              target="_blank"
              rel="noreferrer"
              className="kali-contact-item"
            >
              <ExternalLink size={16} />
              <span>TryHackMe (@{profile.tryhackme.username})</span>
            </a>
          </li>
        ) : null}
      </ul>
    </div>
  );
}
