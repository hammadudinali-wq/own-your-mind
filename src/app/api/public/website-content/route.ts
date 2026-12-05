import { NextResponse } from "next/server";
import { adminDb } from "@/lib/firebase-admin";

export async function GET() {
  try {
    const snapshot = await adminDb
      .collection("settings")
      .doc("websiteContent")
      .get();

    const headings = snapshot.exists
      ? snapshot.data()?.headings ?? []
      : [];

    return NextResponse.json(
      { headings },
      {
        headers: {
          "Cache-Control": "no-store, max-age=0",
        },
      }
    );
  } catch {
    return NextResponse.json(
      { error: "Unable to load website headings." },
      { status: 500 }
    );
  }
}
