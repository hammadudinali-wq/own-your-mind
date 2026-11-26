import { connection, NextRequest, NextResponse } from "next/server";
import { getPublishedPodcastBySlug } from "@/lib/podcasts";

type RouteContext = {
  params: Promise<{ slug: string }>;
};

export async function GET(
  _request: NextRequest,
  context: RouteContext
) {
  await connection();

  try {
    const { slug } = await context.params;
    const podcast = await getPublishedPodcastBySlug(slug);

    if (!podcast) {
      return NextResponse.json(
        { success: false, error: "Podcast not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, podcast });
  } catch (error) {
    console.error("GET public podcast failed:", error);

    return NextResponse.json(
      { success: false, error: "Could not load podcast." },
      { status: 500 }
    );
  }
}
