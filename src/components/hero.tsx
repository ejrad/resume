import { CopyEmailButton } from "@/components/copy-email-button";
import { ScrambleText } from "@/components/scramble-text";
import type { Profile } from "@/lib/types";

export function Hero({
  profile,
  pdfPath,
}: {
  profile: Profile;
  pdfPath: string;
}) {
  return (
    <section id="top" className="cyber-hero">
      <div className="cyber-hero-grid hero-reveal">
        <div className="cyber-hero-copy">
          <h1>
            <ScrambleText text={profile.name} immediate charMs={34} />
          </h1>

          <p className="cyber-hero-lead">
            <ScrambleText
              text={profile.tagline}
              immediate
              delay={180}
              charMs={18}
            />
          </p>

          <div className="aero-cta-row">
            <a
              className="aero-btn"
              href={pdfPath}
              download="ErnestRadayResume.pdf"
            >
              Download resume
            </a>
            {profile.email ? <CopyEmailButton email={profile.email} /> : null}
            <a className="aero-btn aero-btn-secondary" href="#projects">
              Explore projects
            </a>
          </div>

          <div className="hero-social-row">
            {profile.linkedin ? (
              <a
                className="aero-btn aero-btn-secondary aero-icon-btn"
                href={profile.linkedin}
                target="_blank"
                rel="noreferrer"
                aria-label="LinkedIn profile"
                title="LinkedIn"
              >
                <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z" />
                </svg>
              </a>
            ) : null}

            {profile.tryhackme.username &&
            profile.tryhackme.username !== "REPLACE_ME" ? (
              <a
                className="aero-btn aero-btn-secondary aero-icon-btn"
                href={`https://tryhackme.com/p/${profile.tryhackme.username}`}
                target="_blank"
                rel="noreferrer"
                aria-label="TryHackMe profile"
                title="TryHackMe"
              >
                <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M23.702 13.739a4.715 4.715 0 0 0-3.79-4.185 8.18 8.18 0 0 0-7.798-6.489C8.268 3.065 5.04 5.66 4.086 9.218a4.714 4.714 0 0 0-.691 9.277c.42.063.847.095 1.274.095h2.212a.525.525 0 0 0 .525-.525v-1.05a.525.525 0 0 0-.525-.525H4.67a2.62 2.62 0 0 1-.263-5.225l.91-.093.214-.89a6.084 6.084 0 0 1 5.913-4.66c3.05 0 5.631 2.248 6.031 5.27l.116.875.873.142a2.616 2.616 0 0 1-.407 5.197h-1.883a.525.525 0 0 0-.525.525v1.05a.525.525 0 0 0 .525.525h1.883a4.715 4.715 0 0 0 5.647-4.85ZM11.88 11.49a1.574 1.574 0 1 0-1.05 2.976v3.6a1.05 1.05 0 1 0 2.1 0v-3.6a1.574 1.574 0 0 0-1.05-2.976Zm-3.675 2.1a1.575 1.575 0 1 0-1.05 2.975v1.5a1.05 1.05 0 1 0 2.1 0v-1.5a1.574 1.574 0 0 0-1.05-2.975Zm7.35 0a1.574 1.574 0 1 0-1.05 2.975v1.5a1.05 1.05 0 1 0 2.1 0v-1.5a1.575 1.575 0 0 0-1.05-2.975Z" />
                </svg>
              </a>
            ) : null}

            {profile.github ? (
              <a
                className="aero-btn aero-btn-secondary aero-icon-btn"
                href={`https://github.com/${profile.github}`}
                target="_blank"
                rel="noreferrer"
                aria-label="GitHub profile"
                title="GitHub"
              >
                <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2Z" />
                </svg>
              </a>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
