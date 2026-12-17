import { NextRequest, NextResponse } from "next/server";
import { adminDb } from "@/lib/firebase-admin";


export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  const authorization = request.headers.get("authorization");

  if (!secret || authorization !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const now = new Date();
    const snapshot = await adminDb.collection("posts").get();

    const duePosts = snapshot.docs.filter((doc) => {
      const data = doc.data();
      if (data.status !== "scheduled" || data.trashed === true) return false;

      const value = data.scheduledAt;
      const scheduledDate =
        value && typeof value.toDate === "function"
          ? value.toDate()
          : value instanceof Date
            ? value
            : typeof value === "string"
              ? new Date(value)
              : null;

      return scheduledDate instanceof Date &&
        !Number.isNaN(scheduledDate.getTime()) &&
        scheduledDate.getTime() <= now.getTime();
    });

    const results = await Promise.all(
      duePosts.map((doc) =>
        doc.ref.update({
          status: "published",
          publishedAt: now,
          scheduledAt: null,
          updatedAt: now,
        })
      )
    );

    return NextResponse.json({
      success: true,
      published: results.length,
    });
  } catch (error) {
    console.error("Scheduled publishing failed:", error);
    return NextResponse.json(
      { error: "Could not publish scheduled articles." },
      { status: 500 }
    );
  }
}