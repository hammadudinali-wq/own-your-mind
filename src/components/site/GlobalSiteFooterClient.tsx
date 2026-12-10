"use client";

import { Suspense, type ReactNode } from "react";
import { usePathname } from "next/navigation";

export default function GlobalSiteFooterClient({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <Suspense fallback={null}>
      <GlobalSiteFooterContent>{children}</GlobalSiteFooterContent>
    </Suspense>
  );
}

function GlobalSiteFooterContent({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    return null;
  }

  return <>{children}</>;
}