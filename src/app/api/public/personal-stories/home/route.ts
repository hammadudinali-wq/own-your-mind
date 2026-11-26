import { NextResponse } from "next/server";
import { getPublishedPersonalStories } from "@/lib/personal-stories";

export async function GET() {
  try {
    const stories = await getPublishedPersonalStories(6);

    const publicStories = stories.map((story) => ({
      id: story.id,
      title: story.title,
      slug: story.slug,
      excerpt: story.excerpt || "",
      authorDisplayName: story.authorDisplayName || "Community Member",
      publishedAt: story.publishedAt || story.createdAt || null,
    }));

    return NextResponse.json({
      success: true,
      stories: publicStories,
    });
  } catch (error) {
    console.error("Homepage personal stories API error:", error);

    return NextResponse.json(
      { success: false, stories: [], message: "Stories could not be loaded." },
      { status: 500 }
    );
  }
}
