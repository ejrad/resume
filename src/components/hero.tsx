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
                  <path d="M10.705 0C7.54 0 4.902 2.285 4.349 5.291a4.525 4.525 0 0 0-4.107 4.5c0 2.49 2.025 4.513 4.515 4.513h.418c.274 0 .497-.223.497-.497V9.79c0-.274-.223-.497-.497-.497h-.418a3.52 3.52 0 0 1-.066-7.039l.447-.01.06-.443C5.647 2.444 7.98 1 10.705 1c3.133 0 5.68 2.548 5.68 5.68v.51c0 .274.222.497.497.497h.431a2.695 2.695 0 0 1 0 5.39h-.431a.497.497 0 0 0-.497.497v.496h.431a3.69 3.69 0 0 0 .497-7.345C16.921 2.91 14.12 0 10.705 0Zm-.498 8.396a.5.5 0 0 0-.497.497v5.405a.497.497 0 0 0 .994 0V8.893a.497.497 0 0 0-.497-.497Zm3.553 1.495a.497.497 0 0 0-.497.497v4.904a.497.497 0 0 0 .994 0v-4.904a.497.497 0 0 0-.497-.497Zm-7.106.497a.497.497 0 0 0-.497.497v3.413a.497.497 0 0 0 .994 0v-3.413a.497.497 0 0 0-.497-.497ZM10.207 16.5a.497.497 0 0 0-.497.497v4.006a.497.497 0 0 0 .994 0v-4.006a.497.497 0 0 0-.497-.497Zm3.553.5a.497.497 0 0 0-.497.497v2.008a.497.497 0 0 0 .994 0v-2.008a.497.497 0 0 0-.497-.497Zm-7.106 0a.497.497 0 0 0-.497.497v2.008a.497.497 0 0 0 .994 0v-2.008a.497.497 0 0 0-.497-.497Z" />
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
