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
        </div>
      </div>
    </section>
  );
}
