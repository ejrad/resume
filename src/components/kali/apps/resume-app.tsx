"use client";

import dynamic from "next/dynamic";
import { Download, ExternalLink } from "lucide-react";
import type { Profile } from "@/lib/types";

const InlinePdf = dynamic(
  () => import("@/components/inline-pdf").then((m) => m.InlinePdf),
  {
    ssr: false,
    loading: () => <p className="kali-muted">Loading PDF viewer…</p>,
  }
);

export function ResumeApp({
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
    <div className="kali-app-pad">
      <div className="kali-toolbar">
        <a
          className="kali-btn kali-btn-primary"
          href={pdfPath}
          download="ErnestRadayResume.pdf"
        >
          <Download size={14} />
          Download PDF
        </a>
        <a
          className="kali-btn"
          href={pdfPath}
          target="_blank"
          rel="noreferrer"
        >
          <ExternalLink size={14} />
          Open in tab
        </a>
      </div>
      <div className="kali-pdf-frame">
        <InlinePdf file={pdfPath} workerSrc={workerSrc} />
      </div>
    </div>
  );
}
