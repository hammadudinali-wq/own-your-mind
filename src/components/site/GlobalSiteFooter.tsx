"use client";

import { Suspense } from "react";
import { usePathname } from "next/navigation";
import SiteFooter from "@/components/site/SiteFooter";

function GlobalSiteFooterContent() {
  const pathname = usePathname();

  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    return null;
  }

  return <SiteFooter />;
}

export default function GlobalSiteFooter() {
  return (
    <Suspense fallback={null}>
      <GlobalSiteFooterContent />
    </Suspense>
  );
}