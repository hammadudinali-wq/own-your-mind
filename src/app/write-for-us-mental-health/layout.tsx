import type { Metadata } from "next";

export const metadata: Metadata = {
  alternates: {
    canonical: "https://ownyourminds.com/write-for-us-mental-health",
  },
};

export default function RouteLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
