"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { ArrowUpRight, Download, Eye, EyeOff } from "lucide-react";
import { ActionLink } from "@/components/action-link";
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
  const [hasOpened, setHasOpened] = useState(false);
  const prefix = basePath.replace(/\/$/, "");
  const pdfFilename = profile.resumePdf || "ErnestJRadayResume.pdf";
  const pdfPath = `${prefix}/${pdfFilename}`;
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
            <h2>Resume</h2>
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
            <ActionLink
              className="aero-btn aero-btn-secondary"
              href={pdfPath}
              download={pdfFilename}
              toastMessage={`Downloading ${pdfFilename}`}
              toastId="resume-download"
            >
              <Download size={16} aria-hidden="true" />
              <span>Download PDF</span>
            </ActionLink>
            <ActionLink
              className="aero-btn aero-btn-secondary"
              href={pdfPath}
              target="_blank"
              rel="noreferrer"
              toastMessage="Opening resume PDF in a new tab"
              toastId="resume-open"
            >
              <span>Open in new tab</span>
              <ArrowUpRight size={16} aria-hidden="true" />
            </ActionLink>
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
