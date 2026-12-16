import type { Metadata } from "next";
import { CANONICAL_BASE_URL } from "@/lib/site-url";

export const metadata: Metadata = {
  alternates: {
    canonical: `${CANONICAL_BASE_URL}/privacy-policy`,
  },
};

export default function RouteLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
