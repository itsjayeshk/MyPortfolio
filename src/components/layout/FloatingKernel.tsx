"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MessageSquare } from "lucide-react";

export default function FloatingKernel() {
  const pathname = usePathname();
  if (pathname === "/ask") return null;
  return (
    <Link href="/ask" className="float-kernel" aria-label="Open KERNEL, Jayesh's personal AI assistant">
      <MessageSquare size={16} aria-hidden />
      <span className="label">Ask KERNEL</span>
    </Link>
  );
}
