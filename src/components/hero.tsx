import { CopyEmailButton } from "@/components/copy-email-button";
import type { Profile } from "@/lib/types";

export function Hero({
  profile,
  pdfPath,
}: {
  profile: Profile;
  pdfPath: string;
}) {
  return (
    <header className="aero-hero">
      <div className="aero-hero-main hero-reveal">
        <p className="md-prompt" aria-hidden="true">
          <span className="md-prompt-user">ernest@jmu</span>
          <span className="md-prompt-sep">:</span>
          <span className="md-prompt-path">~/resume.md</span>
        </p>
        <h1 className="md-h1">{profile.name}</h1>
        <p className="lead md-quote">{profile.tagline}</p>
        <div className="aero-cta-row">
          <a
            className="aero-btn"
            href={pdfPath}
            download="ErnestRadayResume.pdf"
          >
            Download resume
          </a>
          {profile.email ? <CopyEmailButton email={profile.email} /> : null}
        </div>
        <nav className="hero-jump-links" aria-label="Page sections">
          <a href="#resume">#resume</a>
          <a href="#tryhackme">#practice</a>
          <a href="#projects">#projects</a>
          <a href="#contact">#contact</a>
        </nav>
      </div>
    </header>
  );
}
