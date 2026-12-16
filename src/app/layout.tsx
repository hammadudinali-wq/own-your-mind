import type { Metadata } from "next";
import { cacheLife } from "next/cache";
import { Geist, Geist_Mono } from "next/font/google";
import { getSiteSettings } from "@/lib/settings";
import { CANONICAL_BASE_URL } from "@/lib/site-url";
import GoogleAnalytics from "@/components/analytics/GoogleAnalytics";
import GlobalSiteFooter from "@/components/site/GlobalSiteFooter";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export async function generateMetadata(): Promise<Metadata> {
  "use cache";
  cacheLife("hours");

  const settings = await getSiteSettings();

  return {
    metadataBase: CANONICAL_BASE_URL,
    title: settings.seoTitle,
    description: settings.seoDescription,
    alternates: {
      canonical: "/",
    },
    verification: settings.googleSearchConsoleVerification
      ? { google: settings.googleSearchConsoleVerification }
      : undefined,
    icons: { icon: "/favicon-gemini.jpeg" },
    robots: {
      index: false,
      follow: false,
      googleBot: {
        index: false,
        follow: false,
      },
    },
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        <GoogleAnalytics />
        {children}
        <GlobalSiteFooter />
      </body>
    </html>
  );
}

