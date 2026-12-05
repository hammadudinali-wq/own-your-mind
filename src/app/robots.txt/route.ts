import { NextResponse } from "next/server";
import { adminDb } from "@/lib/firebase-admin";

const DEFAULT_ROBOTS = [
  "User-agent: *",
  "Allow: /",
  "Disallow: /admin",
  "Disallow: /api",
].join("\n");

function getSiteUrl(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();

  try {
    return new URL(configured || "http://localhost:3000").origin;
  } catch {
    return "http://localhost:3000";
  }
}

export async function GET() {
  let content = DEFAULT_ROBOTS;

  try {
    const snapshot = await adminDb.collection("settings").doc("site").get();
    const saved = snapshot.data()?.robotsTxt;

    if (typeof saved === "string" && saved.trim()) {
      content = saved.replace(/\r\n?/g, "\n").trim();
    }
  } catch (error) {
    console.error("Could not load Robots.txt settings:", error);
  }

  if (!/^\s*Sitemap\s*:/im.test(content)) {
    content += `\nSitemap: ${getSiteUrl()}/sitemap.xml`;
  }

  return new NextResponse(`${content.trim()}\n`, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store, no-cache, must-revalidate",
    },
  });
}