import { connection, NextRequest, NextResponse } from "next/server";
import { adminDb } from "@/lib/firebase-admin";

const ALLOWED_PLACEMENTS = [
  "home-slim",
  "home-dark",
  "article-inline", "article-top", "article-middle", "article-bottom",
  "sidebar",
] as const;

type Placement = (typeof ALLOWED_PLACEMENTS)[number];

function getTimestamp(value: unknown): number {
  if (
    value &&
    typeof value === "object" &&
    "toMillis" in value &&
    typeof value.toMillis === "function"
  ) {
    return value.toMillis();
  }

  if (value instanceof Date) {
    return value.getTime();
  }

  return 0;
}

export async function GET(request: NextRequest) {
  await connection();

  try {
    const placement = request.nextUrl.searchParams.get("placement");

    if (
      !placement ||
      !ALLOWED_PLACEMENTS.includes(placement as Placement)
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid ad placement." },
        { status: 400, headers: { "Cache-Control": "no-store" } }
      );
    }

    const snapshot = await adminDb
      .collection("ads")
      .where("status", "==", "published")
      .get();

    const ads = snapshot.docs
      .map((doc) => {
        const data = doc.data();

        return {
          id: doc.id,
          title: data.title ?? "",
          description: data.description ?? "",
          imageUrl: data.imageUrl ?? "",
          destinationUrl: data.destinationUrl ?? "",
          placement: data.placement ?? "",
          updatedAt: getTimestamp(data.updatedAt),
          createdAt: getTimestamp(data.createdAt),
        };
      })
      .filter((ad) => {
        if (ad.placement !== placement) return false;

        try {
          const image = new URL(ad.imageUrl);
          const destination = new URL(ad.destinationUrl);

          return (
            image.protocol === "https:" &&
            image.hostname === "res.cloudinary.com" &&
            destination.protocol === "https:"
          );
        } catch {
          return false;
        }
      })
      .sort((a, b) => {
        return (
          (b.updatedAt || b.createdAt) -
          (a.updatedAt || a.createdAt)
        );
      });

    return NextResponse.json(
      { success: true, ads },
      { headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  } catch (error) {
    console.error("Public ads API error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to load advertisements." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}




