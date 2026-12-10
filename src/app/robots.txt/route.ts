import { NextResponse } from "next/server";
import { adminDb } from "@/lib/firebase-admin";

const DEFAULT_ROBOTS = [
  "User-agent: *",
  "Allow: /",
  "Disallow: /admin",
  "Disallow: /api",
].join("\n");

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

  content = content
    .split(/\r?\n/)
    .filter((line) => !/^\s*Sitemap\s*:/i.test(line))
    .join("\n")
    .trim();

  content += "\nSitemap: https://ownyourminds.com/sitemap.xml";

  return new NextResponse(`${content.trim()}\n`, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store, no-cache, must-revalidate",
    },
  });
}