
import { NextRequest, NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { adminDb } from "@/lib/firebase-admin";
import { requireAdminSession } from "@/lib/admin-session";


const COLLECTION = "ads";

const PLACEMENTS = [
  "home-slim",
  "home-dark",
  "article-inline", "article-top", "article-middle", "article-bottom",
  "sidebar",
] as const;

const STATUSES = ["draft", "published", "paused"] as const;

type Placement = (typeof PLACEMENTS)[number];
type AdStatus = (typeof STATUSES)[number];

function unauthorized() {
  return NextResponse.json(
    { success: false, message: "Unauthorized" },
    { status: 401 }
  );
}

function validateText(value: unknown, maxLength: number) {
  return (
    typeof value === "string" &&
    value.trim().length > 0 &&
    value.trim().length <= maxLength
  );
}

function validHttpsUrl(value: unknown) {
  if (typeof value !== "string") return false;

  try {
    const url = new URL(value);
    return url.protocol === "https:";
  } catch {
    return false;
  }
}

function validImageUrl(value: unknown) {
  if (!validHttpsUrl(value)) return false;

  try {
    const url = new URL(value as string);

    return (
      url.hostname === "res.cloudinary.com" ||
      url.hostname.endsWith(".res.cloudinary.com")
    );
  } catch {
    return false;
  }
}

function serializeAd(id: string, data: FirebaseFirestore.DocumentData) {
  const timestamp = (value: unknown) => {
    if (
      value &&
      typeof value === "object" &&
      "toDate" in value &&
      typeof value.toDate === "function"
    ) {
      return value.toDate().toISOString();
    }

    return null;
  };

  return {
    id,
    title: data.title ?? "",
    description: data.description ?? "",
    imageUrl: data.imageUrl ?? "",
    destinationUrl: data.destinationUrl ?? "",
    placement: data.placement ?? "home-slim",
    status: data.status ?? "draft",
    createdAt: timestamp(data.createdAt),
    updatedAt: timestamp(data.updatedAt),
  };
}

function validateAd(body: Record<string, unknown>) {
  if (!validateText(body.title, 100)) {
    return "Title is required and must be under 100 characters.";
  }

  if (!validateText(body.description, 300)) {
    return "Description is required and must be under 300 characters.";
  }

  if (!validImageUrl(body.imageUrl)) {
    return "Image must be a valid HTTPS Cloudinary image URL.";
  }

  if (!validHttpsUrl(body.destinationUrl)) {
    return "Destination must be a valid HTTPS URL.";
  }

  if (
    typeof body.placement !== "string" ||
    !PLACEMENTS.includes(body.placement as Placement)
  ) {
    return "Invalid ad placement.";
  }

  if (
    typeof body.status !== "string" ||
    !STATUSES.includes(body.status as AdStatus)
  ) {
    return "Invalid ad status.";
  }

  return null;
}

// GET: List all ads for the admin dashboard
export async function GET() {
  try {
    const admin = await requireAdminSession();
    if (!admin) return unauthorized();

    const snapshot = await adminDb.collection(COLLECTION).get();

    const ads = snapshot.docs
      .map((doc) => serializeAd(doc.id, doc.data()))
      .sort((a, b) => {
        return (
          new Date(b.updatedAt ?? 0).getTime() -
          new Date(a.updatedAt ?? 0).getTime()
        );
      });

    return NextResponse.json({ success: true, ads });
  } catch (error) {
    console.error("Admin ads GET error:", error);

    return NextResponse.json(
      { success: false, message: "Could not load ads." },
      { status: 500 }
    );
  }
}

// POST: Create a new ad
export async function POST(request: NextRequest) {
  try {
    const admin = await requireAdminSession();
    if (!admin) return unauthorized();

    const body = await request.json();
    const validationError = validateAd(body);

    if (validationError) {
      return NextResponse.json(
        { success: false, message: validationError },
        { status: 400 }
      );
    }

    const doc = await adminDb.collection(COLLECTION).add({
      title: body.title.trim(),
      description: body.description.trim(),
      imageUrl: body.imageUrl.trim(),
      destinationUrl: body.destinationUrl.trim(),
      placement: body.placement,
      status: body.status,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    });

    return NextResponse.json(
      { success: true, id: doc.id, message: "Ad created successfully." },
      { status: 201 }
    );
  } catch (error) {
    console.error("Admin ads POST error:", error);

    return NextResponse.json(
      { success: false, message: "Could not create ad." },
      { status: 500 }
    );
  }
}

// PATCH: Update an existing ad
export async function PATCH(request: NextRequest) {
  try {
    const admin = await requireAdminSession();
    if (!admin) return unauthorized();

    const body = await request.json();

    if (typeof body.id !== "string" || !body.id.trim()) {
      return NextResponse.json(
        { success: false, message: "Ad ID is required." },
        { status: 400 }
      );
    }

    const validationError = validateAd(body);

    if (validationError) {
      return NextResponse.json(
        { success: false, message: validationError },
        { status: 400 }
      );
    }

    const ref = adminDb.collection(COLLECTION).doc(body.id);
    const existing = await ref.get();

    if (!existing.exists) {
      return NextResponse.json(
        { success: false, message: "Ad not found." },
        { status: 404 }
      );
    }

    await ref.update({
      title: body.title.trim(),
      description: body.description.trim(),
      imageUrl: body.imageUrl.trim(),
      destinationUrl: body.destinationUrl.trim(),
      placement: body.placement,
      status: body.status,
      updatedAt: FieldValue.serverTimestamp(),
    });

    return NextResponse.json({
      success: true,
      message: "Ad updated successfully.",
    });
  } catch (error) {
    console.error("Admin ads PATCH error:", error);

    return NextResponse.json(
      { success: false, message: "Could not update ad." },
      { status: 500 }
    );
  }
}

// DELETE: Remove an ad
export async function DELETE(request: NextRequest) {
  try {
    const admin = await requireAdminSession();
    if (!admin) return unauthorized();

    const id = request.nextUrl.searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { success: false, message: "Ad ID is required." },
        { status: 400 }
      );
    }

    const ref = adminDb.collection(COLLECTION).doc(id);
    const existing = await ref.get();

    if (!existing.exists) {
      return NextResponse.json(
        { success: false, message: "Ad not found." },
        { status: 404 }
      );
    }

    await ref.delete();

    return NextResponse.json({
      success: true,
      message: "Ad deleted successfully.",
    });
  } catch (error) {
    console.error("Admin ads DELETE error:", error);

    return NextResponse.json(
      { success: false, message: "Could not delete ad." },
      { status: 500 }
    );
  }
}




