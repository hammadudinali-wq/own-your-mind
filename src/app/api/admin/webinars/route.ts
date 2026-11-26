
import { NextRequest, NextResponse } from "next/server";
import { FieldValue, type DocumentData } from "firebase-admin/firestore";
import { adminDb } from "@/lib/firebase-admin";
import { requireAdminSession } from "@/lib/admin-session";
import { toWebinar, type WebinarPlatform } from "@/lib/webinars";

const COLLECTION = "webinars";

type WebinarInput = {
  title: string;
  slug: string;
  description: string;
  speaker: string;
  category: string;
  status: "draft" | "published";
  coverImageUrl: string;
  platform: WebinarPlatform;
  eventUrl: string;
  webinarDate: string;
};

const platforms: WebinarPlatform[] = [
  "youtube",
  "zoom",
  "recording",
  "other",
];

function text(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function unauthorized() {
  return NextResponse.json(
    { error: "Unauthorized access." },
    { status: 401 }
  );
}

function fail(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

function isCloudinaryImage(value: string): boolean {
  try {
    const url = new URL(value);
    return (
      url.protocol === "https:" &&
      url.hostname === "res.cloudinary.com" &&
      url.pathname.includes("/image/upload/")
    );
  } catch {
    return false;
  }
}

function isHttpsUrl(value: string): boolean {
  try {
    return new URL(value).protocol === "https:";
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

function parseInput(
  body: Record<string, unknown>
):
  | { ok: true; value: WebinarInput }
  | { ok: false; error: string } {
  const title = text(body.title, 120);

  if (title.length < 3) {
    return { ok: false, error: "Title must be at least 3 characters." };
  }

  const slug = slugify(text(body.slug, 140) || title);

  if (!slug) {
    return { ok: false, error: "Please enter a valid title or slug." };
  }

  const description = text(body.description, 3000);

  if (description.length < 10) {
    return {
      ok: false,
      error: "Description must be at least 10 characters.",
    };
  }

  const speaker = text(body.speaker, 120);

  if (!speaker) {
    return { ok: false, error: "Please enter the speaker name." };
  }

  const category = text(body.category, 80);

  if (!category) {
    return { ok: false, error: "Please enter a category." };
  }

  const coverImageUrl = text(body.coverImageUrl, 1000);

  if (!isCloudinaryImage(coverImageUrl)) {
    return {
      ok: false,
      error: "Please upload a valid Cloudinary cover image.",
    };
  }

  const platform = platforms.includes(body.platform as WebinarPlatform)
    ? (body.platform as WebinarPlatform)
    : "other";

  const eventUrl = text(body.eventUrl, 2000);

  if (!isHttpsUrl(eventUrl)) {
    return { ok: false, error: "Webinar link must be a valid HTTPS URL." };
  }

  const webinarDate = text(body.webinarDate, 30);

  if (!/^\d{4}-\d{2}-\d{2}$/.test(webinarDate)) {
    return { ok: false, error: "Please select a valid webinar date." };
  }

  const parsedDate = new Date(`${webinarDate}T00:00:00.000Z`);

  if (
    Number.isNaN(parsedDate.getTime()) ||
    parsedDate.toISOString().slice(0, 10) !== webinarDate
  ) {
    return { ok: false, error: "Please select a valid webinar date." };
  }

  return {
    ok: true,
    value: {
      title,
      slug,
      description,
      speaker,
      category,
      status: body.status === "published" ? "published" : "draft",
      coverImageUrl,
      platform,
      eventUrl,
      webinarDate,
    },
  };
}

async function slugTaken(slug: string, exceptId?: string) {
  const snapshot = await adminDb
    .collection(COLLECTION)
    .where("slug", "==", slug)
    .limit(5)
    .get();

  return snapshot.docs.some((doc) => doc.id !== exceptId);
}

function toAdminWebinar(id: string, data: DocumentData) {
  return toWebinar(id, data);
}

export async function GET() {
  const admin = await requireAdminSession();

  if (!admin) return unauthorized();

  try {
    const snapshot = await adminDb.collection(COLLECTION).get();

    const webinars = snapshot.docs
      .map((doc) => toAdminWebinar(doc.id, doc.data()))
      .sort((a, b) => b.updatedAt - a.updatedAt);

    return NextResponse.json({ success: true, webinars });
  } catch (error) {
    console.error("GET webinars failed:", error);
    return fail("Could not load webinars.", 500);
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
      return fail("This webinar slug is already in use.", 409);
    }

    const now = FieldValue.serverTimestamp();

    const ref = await adminDb.collection(COLLECTION).add({
      ...parsed.value,
      createdAt: now,
      updatedAt: now,
    });

    return NextResponse.json(
      { success: true, webinar: { id: ref.id, ...parsed.value } },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST webinar failed:", error);
    return fail("Could not create the webinar.", 500);
  }
}

export async function PATCH(request: NextRequest) {
  const admin = await requireAdminSession();

  if (!admin) return unauthorized();

  const body = await readJson(request);

  if (!body) return fail("Invalid request.", 415);

  const id = text(body.id, 200);

  if (!id || id.includes("/")) {
    return fail("Webinar id is required.");
  }

  const parsed = parseInput(body);

  if (!parsed.ok) return fail(parsed.error);

  try {
    const ref = adminDb.collection(COLLECTION).doc(id);
    const snapshot = await ref.get();

    if (!snapshot.exists) return fail("Webinar not found.", 404);

    if (await slugTaken(parsed.value.slug, id)) {
      return fail("This webinar slug is already in use.", 409);
    }

    await ref.update({
      ...parsed.value,
      updatedAt: FieldValue.serverTimestamp(),
    });

    return NextResponse.json({
      success: true,
      webinar: { id, ...parsed.value },
    });
  } catch (error) {
    console.error("PATCH webinar failed:", error);
    return fail("Could not update the webinar.", 500);
  }
}

export async function DELETE(request: NextRequest) {
  const admin = await requireAdminSession();

  if (!admin) return unauthorized();

  const id = text(request.nextUrl.searchParams.get("id"), 200);

  if (!id || id.includes("/")) {
    return fail("Webinar id is required.");
  }

  try {
    const ref = adminDb.collection(COLLECTION).doc(id);
    const snapshot = await ref.get();

    if (!snapshot.exists) return fail("Webinar not found.", 404);

    await ref.delete();

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE webinar failed:", error);
    return fail("Could not delete the webinar.", 500);
  }
}
