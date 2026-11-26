
import { NextResponse } from "next/server";
import { connection } from "next/server";
import { getPublishedWebinars } from "@/lib/webinars";

export async function GET() {
  await connection();

  try {
    const webinars = await getPublishedWebinars(50);

    return NextResponse.json(
      { success: true, webinars },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("Public webinars API failed:", error);

    return NextResponse.json(
      { success: false, error: "Could not load webinars." },
      { status: 500 }
    );
  }
}
