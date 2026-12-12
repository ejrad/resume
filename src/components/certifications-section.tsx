import { ExternalLink } from "lucide-react";
import { Reveal } from "@/components/reveal";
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

  return (
    <section id="certifications" className="aero-band">
      <div className="aero-band-inner">
        <Reveal>
          <div className="aero-section-head">
            <h2>Certifications</h2>
          </div>

          {certs.length > 0 ? (
            <ul className="cert-grid">
              {certs.map((cert) => (
                <li key={cert.name} className="cert-card cyber-card">
                  <a
                    href={cert.credlyUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="cert-link"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={assetPath(cert.image, basePath)}
                      alt={cert.name}
                      className="cert-badge"
                      loading="lazy"
                      decoding="async"
                    />
                    <div className="cert-info">
                      <h3>{cert.name}</h3>
                      {cert.issuer ? <p className="cert-issuer">{cert.issuer}</p> : null}
                      <span className="cert-verify">
                        Verify on Credly <ExternalLink size={12} aria-hidden="true" />
                      </span>
                    </div>
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <p className="muted">
              Credly certification badges will appear here once added to{" "}
              <code>config/profile.json</code>.
            </p>
          )}
        </Reveal>
      </div>
    </section>
  );
}
