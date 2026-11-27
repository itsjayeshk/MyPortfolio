"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { track } from "@/lib/analytics";

interface Props {
  href: string;
  event: string;
  props?: Record<string, string | number | boolean>;
  className?: string;
  external?: boolean;
  download?: boolean;
  children: ReactNode;
}

/** Link that sends a privacy-friendly analytics event when clicked. */
export default function TrackedLink({ href, event, props, className, external, download, children }: Props) {
  const onClick = () => track(event, props);
  if (external || download) {
    return (
      <a
        href={href}
        className={className}
        onClick={onClick}
        {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        {...(download ? { download: true } : {})}
      >
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={className} onClick={onClick}>
      {children}
    </Link>
  );
}
