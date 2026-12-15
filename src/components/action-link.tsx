"use client";

import type { AnchorHTMLAttributes, ReactNode } from "react";
import { useToast } from "@astryxdesign/core/Toast";

type ActionLinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  toastMessage: string;
  toastId: string;
  children: ReactNode;
};

export function ActionLink({
  toastMessage,
  toastId,
  onClick,
  children,
  ...rest
}: ActionLinkProps) {
  const toast = useToast();

  return (
    <a
      {...rest}
      onClick={(e) => {
        onClick?.(e);
        toast({
          type: "info",
          body: toastMessage,
          uniqueID: toastId,
          autoHideDuration: 2400,
        });
      }}
    >
      {children}
    </a>
  );
}
