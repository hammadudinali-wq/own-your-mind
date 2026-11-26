import { connection, NextResponse } from "next/server";
import { getPublishedPodcasts } from "@/lib/podcasts";

export async function GET() {
  await connection();

  try {
    const podcasts = await getPublishedPodcasts(50);

    return NextResponse.json({
      success: true,
      podcasts,
    });
  } catch (error) {
    console.error("GET public podcasts failed:", error);

    return NextResponse.json(
      { success: false, error: "Could not load podcasts.", podcasts: [] },
      { status: 500 }
    );
  }
}
