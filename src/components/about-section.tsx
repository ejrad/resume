import { CyberWave3D } from "@/components/cyber-wave-3d";
import { Reveal } from "@/components/reveal";
import { ScrambleText } from "@/components/scramble-text";
import { TiltCard } from "@/components/tilt-card";
import { assetPath } from "@/lib/assets";
import type { Profile } from "@/lib/types";

function BulletItem({ text, delay = 0 }: { text: string; delay?: number }) {
  const colonIdx = text.indexOf(": ");
  if (colonIdx > 0 && colonIdx <= 28) {
    const label = text.slice(0, colonIdx + 1);
    const rest = text.slice(colonIdx + 1);
    return (
      <li>
        <strong className="timeline-bullet-label">
          <ScrambleText text={label} delay={delay} charMs={18} />
        </strong>
        <ScrambleText text={rest} delay={delay + 90} charMs={12} />
      </li>
    );
  }
  return (
    <li>
      <ScrambleText text={text} delay={delay} charMs={14} />
    </li>
  );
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
            <TiltCard className="about-avatar-wrap" maxTilt={8}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={assetPath("/images/profile.jpg", basePath)}
                alt={profile.name}
                className="about-avatar"
                loading="lazy"
                decoding="async"
              />
            </TiltCard>

            <div className="about-intro-copy">
              <div className="aero-section-head">
                <h2>
                  <ScrambleText text="About Me" />
                </h2>
              </div>
              <p className="about-summary">
                <ScrambleText
                  text="I'm a Computer Science student at James Madison University focusing on improving my skills in cybersecurity."
                  delay={80}
                  charMs={16}
                />
              </p>
              <ul className="about-bullets">
                <li>
                  <ScrambleText
                    text="CCDC Intrusion Detection & Logging Lead for JMU Cyber Defense Club (2026–27)."
                    delay={140}
                    charMs={14}
                  />
                </li>
                <li>
                  <ScrambleText
                    text="Former hobbyist game developer with millions of plays and over $20k revenue."
                    delay={200}
                    charMs={14}
                  />
                </li>
                <li>
                  <ScrambleText
                    text="My main interest is SOC, though I would like to eventually get into pentesting."
                    delay={260}
                    charMs={14}
                  />
                </li>
                <li>
                  <ScrambleText
                    text="Agentic Development enthusiast, creating new projects every week."
                    delay={320}
                    charMs={14}
                  />
                </li>
                <li>
                  <ScrambleText
                    text="I'm always learning new cybersecurity concepts by completing modules on TryHackMe and HackTheBox."
                    delay={380}
                    charMs={14}
                  />
                </li>
                <li>
                  <ScrambleText
                    text="I'm currently using HTB to master Wazuh for CCDC and THM for foundational learning."
                    delay={440}
                    charMs={14}
                  />
                </li>
                <li>
                  <ScrambleText
                    text="My OS of choice is EndeavourOS with Hyprland. Check out my"
                    delay={500}
                    charMs={14}
                  />{" "}
                  <a
                    href="https://github.com/ejrad/dotfiles"
                    target="_blank"
                    rel="noreferrer"
                  >
                    <ScrambleText text="dotfiles" delay={1280} charMs={22} />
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
                <TiltCard
                  key={`${edu.school}-${edu.dates}`}
                  as="article"
                  className="cyber-card timeline-item"
                >
                  <div className="timeline-head">
                    <h4>
                      <ScrambleText text={edu.school} />
                    </h4>
                    <span className="cyber-date">{edu.dates}</span>
                  </div>
                  <p className="timeline-org">
                    <ScrambleText text={edu.detail} delay={60} charMs={16} />
                  </p>
                  {edu.bullets?.length ? (
                    <ul className="timeline-bullets">
                      {edu.bullets.map((b, idx) => (
                        <BulletItem key={idx} text={b} delay={100 + idx * 70} />
                      ))}
                    </ul>
                  ) : null}
                </TiltCard>
              ))}

              {(profile.experience || []).map((exp) => (
                <TiltCard
                  key={`${exp.title}-${exp.dates}`}
                  as="article"
                  className="cyber-card timeline-item"
                >
                  <div className="timeline-head">
                    <h4>
                      <ScrambleText text={exp.title} />
                    </h4>
                    <span className="cyber-date">{exp.dates}</span>
                  </div>
                  <p className="timeline-org">
                    <ScrambleText text={exp.org} delay={60} charMs={16} />
                  </p>
                  {exp.bullets?.length ? (
                    <ul className="timeline-bullets">
                      {exp.bullets.map((b, idx) => (
                        <BulletItem key={idx} text={b} delay={100 + idx * 70} />
                      ))}
                    </ul>
                  ) : null}
                </TiltCard>
              ))}
            </div>
          </Reveal>

          {skillEntries.length > 0 ? (
            <Reveal delay={160} className="about-col">
              <h3 className="subhead">Skills</h3>
              <div className="skills-stack">
                {skillEntries.map(([group, items], gIdx) => (
                  <TiltCard key={group} className="cyber-card skill-group">
                    <h4>
                      <ScrambleText text={group} delay={gIdx * 60} />
                    </h4>
                    <ul className="skill-chips">
                      {items.map((item, sIdx) => (
                        <li key={item}>
                          <ScrambleText
                            text={item}
                            delay={gIdx * 60 + sIdx * 35}
                            charMs={20}
                          />
                        </li>
                      ))}
                    </ul>
                  </TiltCard>
                ))}
              </div>
            </Reveal>
          ) : null}
        </div>
      </div>
    </section>
  );
}
