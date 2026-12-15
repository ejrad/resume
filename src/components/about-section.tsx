import { CyberWave3D } from "@/components/cyber-wave-3d";
import { Reveal } from "@/components/reveal";
import { assetPath } from "@/lib/assets";
import type { Profile } from "@/lib/types";

function BulletItem({ text }: { text: string }) {
  const colonIdx = text.indexOf(": ");
  if (colonIdx > 0 && colonIdx <= 28) {
    const label = text.slice(0, colonIdx + 1);
    const rest = text.slice(colonIdx + 1);
    return (
      <li>
        <strong className="timeline-bullet-label">{label}</strong>
        {rest}
      </li>
    );
  }
  return <li>{text}</li>;
}

export function AboutSection({
  profile,
  basePath = "",
}: {
  profile: Profile;
  basePath?: string;
}) {
  const skillEntries = Object.entries(profile.skills || {});

  return (
    <section id="about" className="aero-band about-band">
      <CyberWave3D />
      <div className="aero-band-inner">
        <Reveal>
          <div className="about-intro-row">
            <div className="about-avatar-wrap">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={assetPath("/images/profile.jpg", basePath)}
                alt={profile.name}
                width={138}
                height={138}
                className="about-avatar"
                loading="lazy"
                decoding="async"
              />
            </div>

            <div className="about-intro-copy">
              <div className="aero-section-head">
                <h2>About Me</h2>
              </div>
              <p className="about-summary">
                I&apos;m a Computer Science student at James Madison University
                focusing on improving my skills in cybersecurity.
              </p>
              <ul className="about-bullets">
                <li>
                  CCDC Intrusion Detection &amp; Logging Lead for JMU Cyber
                  Defense Club (2026–27).
                </li>
                <li>
                  Former hobbyist game developer with millions of plays and over
                  $20k revenue.
                </li>
                <li>
                  My main interest is SOC, though I would like to eventually get
                  into pentesting.
                </li>
                <li>
                  Agentic Development enthusiast, creating new projects every
                  week.
                </li>
                <li>
                  I&apos;m always learning new cybersecurity concepts by
                  completing modules on TryHackMe and HackTheBox.
                </li>
                <li>
                  I&apos;m currently using HTB to master Wazuh for CCDC and THM
                  for foundational learning.
                </li>
                <li>
                  My OS of choice is EndeavourOS with Hyprland. Check out my{" "}
                  <a
                    href="https://github.com/ejrad/dotfiles"
                    target="_blank"
                    rel="noreferrer"
                  >
                    dotfiles
                  </a>
                  !
                </li>
              </ul>
            </div>
          </div>
        </Reveal>

        <div className="about-grid">
          <Reveal delay={80} className="about-col">
            <h3 className="subhead">Education &amp; Experience</h3>
            <div className="cyber-timeline">
              {(profile.education || []).map((edu) => (
                <article
                  key={`${edu.school}-${edu.dates}`}
                  className="cyber-card timeline-item"
                >
                  <div className="timeline-head">
                    <h4>{edu.school}</h4>
                    <span className="cyber-date">{edu.dates}</span>
                  </div>
                  <p className="timeline-org">{edu.detail}</p>
                  {edu.bullets?.length ? (
                    <ul className="timeline-bullets">
                      {edu.bullets.map((b, idx) => (
                        <BulletItem key={idx} text={b} />
                      ))}
                    </ul>
                  ) : null}
                </article>
              ))}

              {(profile.experience || []).map((exp) => (
                <article
                  key={`${exp.title}-${exp.dates}`}
                  className="cyber-card timeline-item"
                >
                  <div className="timeline-head">
                    <h4>{exp.title}</h4>
                    <span className="cyber-date">{exp.dates}</span>
                  </div>
                  <p className="timeline-org">{exp.org}</p>
                  {exp.bullets?.length ? (
                    <ul className="timeline-bullets">
                      {exp.bullets.map((b, idx) => (
                        <BulletItem key={idx} text={b} />
                      ))}
                    </ul>
                  ) : null}
                </article>
              ))}
            </div>
          </Reveal>

          {skillEntries.length > 0 ? (
            <Reveal delay={160} className="about-col">
              <h3 className="subhead">Skills</h3>
              <div className="skills-stack">
                {skillEntries.map(([group, items]) => (
                  <div key={group} className="cyber-card skill-group">
                    <h4>{group}</h4>
                    <ul className="skill-chips">
                      {items.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </Reveal>
          ) : null}
        </div>
      </div>
    </section>
  );
}
