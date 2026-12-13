import { AboutSection } from "@/components/about-section";
import { CertificationsSection } from "@/components/certifications-section";
import { CopyEmailButton } from "@/components/copy-email-button";
import { CyberGlobe3D } from "@/components/cyber-globe-3d";
import { Hero } from "@/components/hero";
import { Navbar } from "@/components/navbar";
import { ProjectsSection } from "@/components/projects-section";
import { ResumeDocument } from "@/components/resume-document";
import { Reveal } from "@/components/reveal";
import { ScrambleText } from "@/components/scramble-text";
import { ScrollProgress } from "@/components/scroll-progress";
import { TryHackMeSection } from "@/components/tryhackme-section";
import { assetPath } from "@/lib/assets";
import { getBasePath } from "@/lib/base-path";
import { getProfile, getThm } from "@/lib/data";

export default function Home() {
  const profile = getProfile();
  const thm = getThm();
  const basePath = getBasePath();
  const pdfPath = assetPath(`/${profile.resumePdf || "ErnestRadayResume.pdf"}`, basePath);

  return (
    <div className="aero-page">
      <CyberGlobe3D />
      <ScrollProgress />
      <Navbar github={profile.github} />
      <main className="aero-content">
        <Hero profile={profile} pdfPath={pdfPath} basePath={basePath} />
        <AboutSection profile={profile} basePath={basePath} />
        <ResumeDocument profile={profile} basePath={basePath} />
        <CertificationsSection profile={profile} basePath={basePath} />
        <ProjectsSection profile={profile} />
        <TryHackMeSection profile={profile} thm={thm} basePath={basePath} />
        <footer id="contact" className="aero-band aero-band-footer">
          <div className="aero-band-inner">
            <Reveal>
              <div className="aero-section-head">
                <h2>
                  <ScrambleText text="Contact" />
                </h2>
                {profile.email ? <CopyEmailButton email={profile.email} /> : null}
              </div>
              <div className="aero-footer-body">
                <p className="footer-identity">
                  {profile.name}
                  {profile.location ? ` · ${profile.location}` : ""}
                </p>
                <ul>
                  {profile.email ? (
                    <li>
                      <a href={`mailto:${profile.email}`}>{profile.email}</a>
                    </li>
                  ) : null}
                  {profile.github ? (
                    <li>
                      <a href={`https://github.com/${profile.github}`}>GitHub</a>
                    </li>
                  ) : null}
                  {profile.linkedin ? (
                    <li>
                      <a href={profile.linkedin}>LinkedIn</a>
                    </li>
                  ) : null}
                  {profile.tryhackme.username && profile.tryhackme.username !== "REPLACE_ME" ? (
                    <li>
                      <a href={`https://tryhackme.com/p/${profile.tryhackme.username}`}>TryHackMe</a>
                    </li>
                  ) : null}
                </ul>
              </div>
            </Reveal>
          </div>
        </footer>
      </main>
    </div>
  );
}
