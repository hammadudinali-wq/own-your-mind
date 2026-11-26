import { NextRequest, NextResponse } from "next/server";
import { FieldValue, type DocumentData } from "firebase-admin/firestore";
import { adminDb } from "@/lib/firebase-admin";
import { requireAdminSession } from "@/lib/admin-session";

const COLLECTION = "freebies";

type FreebieStatus = "draft" | "published";

type FreebieInput = {
  title: string;
  slug: string;
  description: string;
  category: string;
  status: FreebieStatus;
  coverImageUrl: string;
  fileUrl: string;
  fileName: string;
  fileSize: number;
};

function text(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function slugify(value: string): string {
  return value.toLowerCase().trim()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function unauthorized() {
  return NextResponse.json({ error: "Unauthorized access." }, { status: 401 });
}

function fail(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

function isCloudinaryUrl(value: string, resource: "image" | "raw"): boolean {
  try {
    const url = new URL(value);
    return (
      url.protocol === "https:" &&
      url.hostname === "res.cloudinary.com" &&
      url.pathname.includes(`/${resource}/upload/`)
    );
  } catch {
    return false;
  }
}

async function readJson(
  request: NextRequest
): Promise<Record<string, unknown> | null> {
  if (!request.headers.get("content-type")?.includes("application/json")) {
    return null;
  }

  try {
    const data: unknown = await request.json();
    if (data && typeof data === "object" && !Array.isArray(data)) {
      return data as Record<string, unknown>;
    }
    return null;
  } catch {
    return null;
  }
}

function parseInput(body: Record<string, unknown>):
  | { ok: true; value: FreebieInput }
  | { ok: false; error: string } {
  const title = text(body.title, 120);
  if (title.length < 3) {
    return { ok: false, error: "Title must be at least 3 characters." };
  }

  const slug = slugify(text(body.slug, 120) || title);
  if (!slug) {
    return { ok: false, error: "Please enter a valid title or slug." };
  }

  const description = text(body.description, 700);
  if (description.length < 10) {
    return { ok: false, error: "Description must be at least 10 characters." };
  }

  const category = text(body.category, 60);
  if (!category) {
    return { ok: false, error: "Please enter a category." };
  }

  const coverImageUrl = text(body.coverImageUrl, 1000);
  if (!isCloudinaryUrl(coverImageUrl, "image")) {
    return { ok: false, error: "Please upload a valid cover image to Cloudinary." };
  }

  const fileUrl = text(body.fileUrl, 1000);
  if (!isCloudinaryUrl(fileUrl, "raw")) {
    return { ok: false, error: "Please upload a valid PDF resource to Cloudinary." };
  }

  const fileName = text(body.fileName, 180);
  if (!fileName.toLowerCase().endsWith(".pdf")) {
    return { ok: false, error: "Only PDF files are supported." };
  }

  const fileSize = Number(body.fileSize);
  if (!Number.isSafeInteger(fileSize) || fileSize < 1 || fileSize > 25 * 1024 * 1024) {
    return { ok: false, error: "PDF file size must be 25 MB or less." };
  }

  return {
    ok: true,
    value: {
      title,
      slug,
      description,
      category,
      status: body.status === "published" ? "published" : "draft",
      coverImageUrl,
      fileUrl,
      fileName,
      fileSize,
    },
  };
}

function timestamp(data: DocumentData, field: string): number {
  const value = data[field];
  return value && typeof value.toMillis === "function" ? value.toMillis() : 0;
}

function toFreebie(id: string, data: DocumentData) {
  return {
    id,
    title: text(data.title, 120),
    slug: text(data.slug, 120),
    description: text(data.description, 700),
    category: text(data.category, 60),
    status: data.status === "published" ? "published" : "draft",
    coverImageUrl: text(data.coverImageUrl, 1000),
    fileUrl: text(data.fileUrl, 1000),
    fileName: text(data.fileName, 180),
    fileSize: Number(data.fileSize) || 0,
    createdAt: timestamp(data, "createdAt"),
    updatedAt: timestamp(data, "updatedAt"),
  };
}

async function slugTaken(slug: string, exceptId?: string) {
  const snapshot = await adminDb.collection(COLLECTION)
    .where("slug", "==", slug).limit(2).get();

  return snapshot.docs.some((doc) => doc.id !== exceptId);
}

export async function GET() {
  const admin = await requireAdminSession();
  if (!admin) return unauthorized();

  try {
    const snapshot = await adminDb.collection(COLLECTION).get();
    const freebies = snapshot.docs
      .map((doc) => toFreebie(doc.id, doc.data()))
      .sort((a, b) => b.updatedAt - a.updatedAt);

    return NextResponse.json({ success: true, freebies });
  } catch (error) {
    console.error("GET freebies failed:", error);
    return fail("Could not load freebies.", 500);
  }
}

export async function POST(request: NextRequest) {
  const admin = await requireAdminSession();
  if (!admin) return unauthorized();

  const body = await readJson(request);
  if (!body) return fail("Invalid request.", 415);

  const parsed = parseInput(body);
  if (!parsed.ok) return fail(parsed.error);

  try {
    if (await slugTaken(parsed.value.slug)) {
      return fail("This freebie slug is already in use.", 409);
    }

    const ref = await adminDb.collection(COLLECTION).add({
      ...parsed.value,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    });

    return NextResponse.json(
      { success: true, freebie: { id: ref.id, ...parsed.value } },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST freebie failed:", error);
    return fail("Could not create the freebie.", 500);
  }
}

export async function PATCH(request: NextRequest) {
  const admin = await requireAdminSession();
  if (!admin) return unauthorized();

  const body = await readJson(request);
  if (!body) return fail("Invalid request.", 415);

  const id = text(body.id, 200);
  if (!id || id.includes("/")) return fail("Freebie id is required.");

  const parsed = parseInput(body);
  if (!parsed.ok) return fail(parsed.error);

  try {
    const ref = adminDb.collection(COLLECTION).doc(id);
    const snapshot = await ref.get();

    if (!snapshot.exists) return fail("Freebie not found.", 404);
    if (await slugTaken(parsed.value.slug, id)) {
      return fail("This freebie slug is already in use.", 409);
    }

    await ref.update({
      ...parsed.value,
      updatedAt: FieldValue.serverTimestamp(),
    });

    return NextResponse.json({
      success: true,
      freebie: { id, ...parsed.value },
    });
  } catch (error) {
    console.error("PATCH freebie failed:", error);
    return fail("Could not update the freebie.", 500);
  }
}

export async function DELETE(request: NextRequest) {
  const admin = await requireAdminSession();
  if (!admin) return unauthorized();

  const id = text(request.nextUrl.searchParams.get("id"), 200);
  if (!id || id.includes("/")) return fail("Freebie id is required.");

  try {
    const ref = adminDb.collection(COLLECTION).doc(id);
    const snapshot = await ref.get();

    if (!snapshot.exists) return fail("Freebie not found.", 404);

    await ref.delete();
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE freebie failed:", error);
    return fail("Could not delete the freebie.", 500);
  }
}
