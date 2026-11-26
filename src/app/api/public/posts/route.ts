
import { NextResponse } from "next/server";
import { getPublishedPosts } from "@/lib/public-posts";

export async function GET() {
  try {
    const posts = await getPublishedPosts();

    return NextResponse.json(
      {
        success: true,
        posts,
      },
      {
        headers: {
          "Cache-Control": "no-store, max-age=0",
        },
      }
    );
  } catch (error) {
    console.error("Public posts API error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to load published articles.",
      },
      {
        status: 500,
        headers: {
          "Cache-Control": "no-store, max-age=0",
        },
      }
    );
  }
}
