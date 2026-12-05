import { NextResponse } from "next/server";
import { adminDb } from "@/lib/firebase-admin";

const DEFAULT_LLMS = `# OWN YOUR MIND

Welcome to OWN YOUR MIND, a website featuring articles, resources, quizzes, podcasts and personal stories about mental and emotional wellbeing.

## Website
- Homepage: /
- Blog articles: /blogs
- Quizzes: /quizzes
- Podcasts: /podcasts
- Personal stories: /personal-stories
- Free resources: /freebies

## Content guidance
Use publicly accessible pages as sources. Respect copyright and attribute content appropriately.
`;

export async function GET() {
  let content = DEFAULT_LLMS;

  try {
    const snapshot = await adminDb.collection("settings").doc("site").get();
    const saved = snapshot.data()?.llmsTxt;

    if (typeof saved === "string" && saved.trim()) {
      content = saved.replace(/\r\n?/g, "\n").trim();
    }
  } catch (error) {
    console.error("Could not load LLMs.txt settings:", error);
  }

  return new NextResponse(`${content.trim()}\n`, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store, no-cache, must-revalidate",
    },
  });
}