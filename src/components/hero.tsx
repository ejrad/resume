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
        <h1>{profile.name}</h1>
        <p className="lead">{profile.tagline}</p>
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
          <a href="#resume">Resume</a>
          <a href="#tryhackme">Practice</a>
          <a href="#projects">Projects</a>
          <a href="#contact">Contact</a>
        </nav>
      </div>
    </header>
  );
}
