import { CopyEmailButton } from "@/components/copy-email-button";
import { Hero } from "@/components/hero";
import { ProjectsSection } from "@/components/projects-section";
import { ResumeDocument } from "@/components/resume-document";
import { ScrollProgress } from "@/components/scroll-progress";
import { SectionScrollRail } from "@/components/section-scroll-rail";
import { TryHackMeSection } from "@/components/tryhackme-section";
import { assetPath } from "@/lib/assets";
import { getBasePath } from "@/lib/base-path";
import { getProfile, getRobloxData, getThm } from "@/lib/data";

export default function Home() {
  const profile = getProfile();
  const thm = getThm();
  const robloxData = getRobloxData();
  const basePath = getBasePath();
  const pdfPath = assetPath(`/${profile.resumePdf || "ErnestRadayResume.pdf"}`, basePath);
  const scrollSections = [
    { id: "resume", label: "Resume" },
    { id: "tryhackme", label: "Practice" },
    ...(profile.projects?.length ? [{ id: "projects", label: "Projects" }] : []),
  ];

  return (
    <div className="aero-page">
      <ScrollProgress />
      <SectionScrollRail sections={scrollSections} />
      <main className="aero-content">
        <Hero profile={profile} pdfPath={pdfPath} />
        <ResumeDocument profile={profile} basePath={basePath} />
        <TryHackMeSection profile={profile} thm={thm} basePath={basePath} />
        <ProjectsSection profile={profile} robloxData={robloxData} />
        <footer id="contact" className="aero-band aero-band-footer">
          <div className="aero-band-inner">
            <div className="aero-section-head">
              <h2>Contact</h2>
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
          </div>
        </footer>
      </main>
    </div>
  );
}
