import { NextResponse } from "next/server";

import { adminDb } from "@/lib/firebase-admin";
import { requireAdminSession } from "@/lib/admin-session";

export async function GET() {
  const admin = await requireAdminSession();

  if (!admin) {
    return NextResponse.json(
      { error: "Unauthorized access." },
      { status: 401 }
    );
  }

  try {
    const snapshot = await adminDb
      .collection("newsletterSubscribers")
      .count()
      .get();

    return NextResponse.json(
      { count: snapshot.data().count },
      {
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  } catch (error) {
    console.error("Newsletter subscriber count failed:", error);

    return NextResponse.json(
      { error: "Could not load subscriber count." },
      { status: 500 }
    );
  }
}
