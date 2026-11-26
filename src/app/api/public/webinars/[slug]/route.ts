import { connection, NextResponse } from "next/server";
import { getPublishedWebinarBySlug } from "@/lib/webinars";

type RouteContext = {
  params: Promise<{ slug: string }>;
};

export async function GET(
  _request: Request,
  { params }: RouteContext
) {
  try {
    await connection();

    const { slug } = await params;
    const webinar = await getPublishedWebinarBySlug(slug);

    if (!webinar) {
      return NextResponse.json(
        { success: false, error: "Webinar not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      webinar,
    });
  } catch (error) {
    console.error("Public webinar detail error:", error);

    return NextResponse.json(
      { success: false, error: "Could not load webinar." },
      { status: 500 }
    );
  }
}