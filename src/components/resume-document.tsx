"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Reveal } from "@/components/reveal";
import type { Profile } from "@/lib/types";

const InlinePdf = dynamic(() => import("./inline-pdf").then((m) => m.InlinePdf), {
  ssr: false,
  loading: () => <p className="muted">Loading resume…</p>,
});

export function ResumeDocument({
  profile,
  basePath = "",
}: {
  profile: Profile;
  basePath?: string;
}) {
  const [expanded, setExpanded] = useState(false);
  const prefix = basePath.replace(/\/$/, "");
  const pdfPath = `${prefix}/${profile.resumePdf || "ErnestRadayResume.pdf"}`;
  const workerSrc = `${prefix}/pdf.worker.min.mjs`;

  return (
    <section id="resume" className="aero-band">
      <div className="aero-band-inner">
        <Reveal>
          <div className="aero-section-head">
            <div>
              <p className="sec-label">02 // resume</p>
              <h2>Curriculum Vitae</h2>
            </div>
            <div className="aero-section-actions">
              <button
                type="button"
                className={`aero-btn${expanded ? " aero-btn-secondary is-open" : ""}`}
                onClick={() => setExpanded((v) => !v)}
                aria-expanded={expanded}
                aria-controls="resume-preview-panel"
              >
                <span className="icon-morph" aria-hidden="true">
                  <Eye size={16} className="icon-morph-a" />
                  <EyeOff size={16} className="icon-morph-b" />
                </span>
                <span>{expanded ? "Hide resume" : "Show resume"}</span>
              </button>
              <a
                className="aero-btn aero-btn-secondary"
                href={pdfPath}
                download="ErnestRadayResume.pdf"
              >
                Download PDF
              </a>
              <a
                className="aero-btn aero-btn-secondary"
                href={pdfPath}
                target="_blank"
                rel="noreferrer"
              >
                Open in tab
              </a>
            </div>
          </div>

          {expanded ? (
            <div id="resume-preview-panel" className="resume-shell resume-wipe">
              <InlinePdf file={pdfPath} workerSrc={workerSrc} />
            </div>
          ) : (
            <p className="md-collapsed-note">
              <code>ErnestRadayResume.pdf</code> — collapsed. Click{" "}
              <button
                type="button"
                className="md-inline-trigger"
                onClick={() => setExpanded(true)}
              >
                Show resume
              </button>{" "}
              to preview inline.
            </p>
          )}
        </Reveal>
      </div>
    </section>
  );
}
