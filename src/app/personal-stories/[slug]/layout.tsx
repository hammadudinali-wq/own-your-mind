import type { Metadata } from "next";
import { CANONICAL_BASE_URL } from "@/lib/site-url";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;

  return {
    alternates: {
      canonical: `${CANONICAL_BASE_URL}/personal-stories/${encodeURIComponent(slug)}`,
    },
  };
}

export default function RouteLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
