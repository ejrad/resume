"use client";

import { useEffect, useRef, useState } from "react";
import { useToast } from "@astryxdesign/core/Toast";
import { Check, Copy } from "lucide-react";

export function CopyEmailButton({ email }: { email: string }) {
  const toast = useToast();
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      const el = document.createElement("textarea");
      el.value = email;
      el.setAttribute("readonly", "");
      el.style.position = "absolute";
      el.style.left = "-9999px";
      document.body.appendChild(el);
      el.select();
      document.execCommand("copy");
      document.body.removeChild(el);
    }

    setCopied(true);
    toast({
      type: "info",
      body: `Copied ${email} to clipboard`,
      uniqueID: "copy-email",
      autoHideDuration: 2400,
    });
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setCopied(false), 1600);
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className={`aero-btn aero-btn-secondary copy-btn${copied ? " is-copied" : ""}`}
      aria-live="polite"
    >
      <span className="icon-morph" aria-hidden="true">
        <Copy size={16} className="icon-morph-a" />
        <Check size={16} className="icon-morph-b" />
      </span>
      <span className="copy-label">{copied ? "Copied" : "Copy email"}</span>
    </button>
  );
}
