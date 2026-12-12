import { Reveal } from "@/components/reveal";
import type { Profile } from "@/lib/types";

export function AboutSection({ profile }: { profile: Profile }) {
  const skillEntries = Object.entries(profile.skills || {});

  return (
    <section id="about" className="aero-band">
      <div className="aero-band-inner">
        <Reveal>
          <div className="sec-head">
            <div>
              <p className="sec-label">01 // about &amp; background</p>
              <h2>Security-minded, systems-grounded</h2>
            </div>
          </div>
          {profile.summary ? (
            <p className="about-summary md-quote">{profile.summary}</p>
          ) : null}
        </Reveal>

        <div className="about-grid">
          <Reveal delay={80} className="about-col">
            <h3 className="subhead">Experience &amp; Education</h3>
            <div className="cyber-timeline">
              {(profile.experience || []).map((exp) => (
                <article key={`${exp.title}-${exp.dates}`} className="cyber-card timeline-item">
                  <div className="timeline-head">
                    <h4>{exp.title}</h4>
                    <span className="cyber-date">{exp.dates}</span>
                  </div>
                  <p className="timeline-org">{exp.org}</p>
                  {exp.bullets?.length ? (
                    <ul className="timeline-bullets">
                      {exp.bullets.map((b, idx) => (
                        <li key={idx}>{b}</li>
                      ))}
                    </ul>
                  ) : null}
                </article>
              ))}

              {(profile.education || []).map((edu) => (
                <article key={`${edu.school}-${edu.dates}`} className="cyber-card timeline-item">
                  <div className="timeline-head">
                    <h4>{edu.school}</h4>
                    <span className="cyber-date">{edu.dates}</span>
                  </div>
                  <p className="timeline-detail">{edu.detail}</p>
                </article>
              ))}
            </div>
          </Reveal>

          {skillEntries.length > 0 ? (
            <Reveal delay={160} className="about-col">
              <h3 className="subhead">Skills &amp; Certifications</h3>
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
