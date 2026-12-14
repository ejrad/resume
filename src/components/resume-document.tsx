"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Reveal } from "@/components/reveal";
import { ScrambleText } from "@/components/scramble-text";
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
  const [hasOpened, setHasOpened] = useState(false);
  const prefix = basePath.replace(/\/$/, "");
  const pdfPath = `${prefix}/${profile.resumePdf || "ErnestRadayResume.pdf"}`;
  const workerSrc = `${prefix}/pdf.worker.min.mjs`;

  const toggle = () => {
    setExpanded((v) => {
      const next = !v;
      if (next) setHasOpened(true);
      return next;
    });
  };

  return (
    <section id="resume" className="aero-band">
      <div className="aero-band-inner">
        <Reveal>
          <div className="aero-section-head">
            <h2>
              <ScrambleText text="Resume" />
            </h2>
          </div>

          <div className="aero-section-actions" style={{ marginBottom: expanded ? "1.25rem" : 0 }}>
            <button
              type="button"
              className={`aero-btn${expanded ? " aero-btn-secondary is-open" : ""}`}
              onClick={toggle}
              aria-expanded={expanded}
              aria-controls="resume-preview-panel"
            >
              <span className="icon-morph" aria-hidden="true">
                <Eye size={16} className="icon-morph-a" />
                <EyeOff size={16} className="icon-morph-b" />
              </span>
              <span>{expanded ? "Hide resume" : "Show resume"}</span>
            </button>
            {expanded ? (
              <>
                <a
                  className="aero-btn aero-btn-secondary resume-action-in"
                  href={pdfPath}
                  download="ErnestRadayResume.pdf"
                >
                  Download PDF
                </a>
                <a
                  className="aero-btn aero-btn-secondary resume-action-in"
                  href={pdfPath}
                  target="_blank"
                  rel="noreferrer"
                >
                  Open in tab
                </a>
              </>
            ) : null}
          </div>

          {hasOpened ? (
            <div
              id="resume-preview-panel"
              className={`resume-collapse${expanded ? " is-expanded" : ""}`}
              aria-hidden={!expanded}
            >
              <div className="resume-collapse-inner">
                <div className="resume-shell">
                  <InlinePdf file={pdfPath} workerSrc={workerSrc} />
                </div>
              </div>
            </div>
          ) : null}
        </Reveal>
      </div>
    </section>
  );
}
