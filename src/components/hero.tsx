import { CopyEmailButton } from "@/components/copy-email-button";
import { TypedRole } from "@/components/typed-role";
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
          <h1>{profile.name}</h1>

          <TypedRole />

          <p className="cyber-hero-lead">{profile.tagline}</p>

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
        </div>
      </div>
    </section>
  );
}
