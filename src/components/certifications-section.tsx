import { Reveal } from "@/components/reveal";
import { ScrambleText } from "@/components/scramble-text";
import { TiltCard } from "@/components/tilt-card";
import { assetPath } from "@/lib/assets";
import type { Profile } from "@/lib/types";

export function CertificationsSection({
  profile,
  basePath = "",
}: {
  profile: Profile;
  basePath?: string;
}) {
  const certs = profile.certifications || [];
  const inProgress = profile.certificationsInProgress || [];

  return (
    <section id="certifications" className="aero-band">
      <div className="aero-band-inner">
        <Reveal>
          <div className="aero-section-head">
            <h2>
              <ScrambleText text="Certifications" />
            </h2>
          </div>

          {certs.length > 0 ? (
            <ul className="cert-grid">
              {certs.map((cert) => (
                <TiltCard key={cert.name} as="li" className="cert-card" maxTilt={8}>
                  <a
                    href={cert.credlyUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="cert-badge-link"
                    aria-label={`${cert.name} — verify on Credly`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={assetPath(cert.image, basePath)}
                      alt={cert.name}
                      className="cert-badge"
                      loading="lazy"
                      decoding="async"
                    />
                  </a>
                  <h3 className="cert-title">
                    <ScrambleText text={cert.name} />
                  </h3>
                </TiltCard>
              ))}
            </ul>
          ) : null}

          {inProgress.length > 0 ? (
            <div className="cert-subsection">
              <h3 className="subhead">Studying For</h3>
              <ul className="cert-progress-list">
                {inProgress.map((item, idx) => (
                  <TiltCard
                    key={item.name}
                    as="li"
                    className="cyber-card cert-progress-item"
                  >
                    <span className="cert-progress-dot" aria-hidden="true" />
                    <div>
                      <h4>
                        <ScrambleText text={item.name} delay={idx * 70} />
                      </h4>
                      {item.issuer ? (
                        <p>
                          <ScrambleText
                            text={item.issuer}
                            delay={idx * 70 + 60}
                            charMs={18}
                          />
                        </p>
                      ) : null}
                    </div>
                  </TiltCard>
                ))}
              </ul>
            </div>
          ) : null}
        </Reveal>
      </div>
    </section>
  );
}
