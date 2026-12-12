"use client";

import dynamic from "next/dynamic";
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
  const prefix = basePath.replace(/\/$/, "");
  const pdfPath = `${prefix}/${profile.resumePdf || "ErnestRadayResume.pdf"}`;
  const workerSrc = `${prefix}/pdf.worker.min.mjs`;

  return (
    <section id="resume" className="aero-band">
      <div className="aero-band-inner">
        <div className="aero-section-head">
          <h2>Resume</h2>
          <div className="aero-section-actions">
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

        <div className="resume-shell">
          <InlinePdf file={pdfPath} workerSrc={workerSrc} />
        </div>
      </div>
    </section>
  );
}
