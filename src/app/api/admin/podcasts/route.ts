import { NextRequest, NextResponse } from "next/server";
import { FieldValue, type DocumentData } from "firebase-admin/firestore";
import { adminDb } from "@/lib/firebase-admin";
import { requireAdminSession } from "@/lib/admin-session";
import { toPodcast } from "@/lib/podcasts";

const COLLECTION = "podcasts";
const MAX_AUDIO_SIZE = 100 * 1024 * 1024;

type PodcastInput = {
  title: string;
  slug: string;
  episodeNumber: number;
  description: string;
  category: string;
  status: "draft" | "published";
  coverImageUrl: string;
  audioType: "upload" | "external";
  audioUrl: string;
  audioFileName: string;
  audioFileSize: number;
  releaseDate: string;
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

function isCloudinaryUrl(value: string, resource: "image" | "video"): boolean {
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

function isHttpsUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "https:";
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
  | { ok: true; value: PodcastInput }
  | { ok: false; error: string } {
  const title = text(body.title, 120);

  if (title.length < 3) {
    return { ok: false, error: "Title must be at least 3 characters." };
  }

  const slug = slugify(text(body.slug, 140) || title);

  if (!slug) {
    return { ok: false, error: "Please enter a valid title or slug." };
  }

  const episodeNumber = Number(body.episodeNumber);

  if (
    !Number.isSafeInteger(episodeNumber) ||
    episodeNumber < 1 ||
    episodeNumber > 100000
  ) {
    return { ok: false, error: "Enter a valid episode number." };
  }

  const description = text(body.description, 3000);

  if (description.length < 10) {
    return { ok: false, error: "Description must be at least 10 characters." };
  }

  const category = text(body.category, 80);

  if (!category) {
    return { ok: false, error: "Please enter a category." };
  }

  const coverImageUrl = text(body.coverImageUrl, 1000);

  if (!isCloudinaryUrl(coverImageUrl, "image")) {
    return { ok: false, error: "Please upload a valid Cloudinary cover image." };
  }

  const audioType = body.audioType === "external" ? "external" : "upload";
  const audioUrl = text(body.audioUrl, 2000);
  const audioFileName = text(body.audioFileName, 180);
  const audioFileSize = Number(body.audioFileSize) || 0;

  if (!audioUrl) {
    return { ok: false, error: "Please upload an MP3 or enter an audio URL." };
  }

  if (audioType === "upload") {
    if (!isCloudinaryUrl(audioUrl, "video")) {
      return { ok: false, error: "Please upload a valid Cloudinary audio file." };
    }

    if (!audioFileName.toLowerCase().endsWith(".mp3")) {
      return { ok: false, error: "Uploaded audio must be an MP3 file." };
    }

    if (
      !Number.isSafeInteger(audioFileSize) ||
      audioFileSize < 1 ||
      audioFileSize > MAX_AUDIO_SIZE
    ) {
      return { ok: false, error: "MP3 file must be 100 MB or less." };
    }
  } else {
    if (!isHttpsUrl(audioUrl)) {
      return { ok: false, error: "External audio URL must use HTTPS." };
    }
  }

  const releaseDate = text(body.releaseDate, 30);

  if (!/^\d{4}-\d{2}-\d{2}$/.test(releaseDate)) {
    return { ok: false, error: "Please select a valid release date." };
  }

  const parsedDate = new Date(`${releaseDate}T00:00:00.000Z`);

  if (
    Number.isNaN(parsedDate.getTime()) ||
    parsedDate.toISOString().slice(0, 10) !== releaseDate
  ) {
    return { ok: false, error: "Please select a valid release date." };
  }

  return {
    ok: true,
    value: {
      title,
      slug,
      episodeNumber,
      description,
      category,
      status: body.status === "published" ? "published" : "draft",
      coverImageUrl,
      audioType,
      audioUrl,
      audioFileName: audioType === "upload" ? audioFileName : "",
      audioFileSize: audioType === "upload" ? audioFileSize : 0,
      releaseDate,
    },
  };
}

async function slugTaken(slug: string, exceptId?: string) {
  const snapshot = await adminDb
    .collection(COLLECTION)
    .where("slug", "==", slug)
    .limit(3)
    .get();

  return snapshot.docs.some((doc) => doc.id !== exceptId);
}

function toAdminPodcast(id: string, data: DocumentData) {
  return toPodcast(id, data);
}

export async function GET() {
  const admin = await requireAdminSession();

  if (!admin) return unauthorized();

  try {
    const snapshot = await adminDb.collection(COLLECTION).get();

    const podcasts = snapshot.docs
      .map((doc) => toAdminPodcast(doc.id, doc.data()))
      .sort((a, b) => b.updatedAt - a.updatedAt);

    return NextResponse.json({ success: true, podcasts });
  } catch (error) {
    console.error("GET podcasts failed:", error);
    return fail("Could not load podcasts.", 500);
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
      return fail("This podcast slug is already in use.", 409);
    }

    const now = FieldValue.serverTimestamp();

    const ref = await adminDb.collection(COLLECTION).add({
      ...parsed.value,
      createdAt: now,
      updatedAt: now,
    });

    return NextResponse.json(
      { success: true, podcast: { id: ref.id, ...parsed.value } },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST podcast failed:", error);
    return fail("Could not create the podcast.", 500);
  }
}

export async function PATCH(request: NextRequest) {
  const admin = await requireAdminSession();

  if (!admin) return unauthorized();

  const body = await readJson(request);

  if (!body) return fail("Invalid request.", 415);

  const id = text(body.id, 200);

  if (!id || id.includes("/")) {
    return fail("Podcast id is required.");
  }

  const parsed = parseInput(body);

  if (!parsed.ok) return fail(parsed.error);

  try {
    const ref = adminDb.collection(COLLECTION).doc(id);
    const snapshot = await ref.get();

    if (!snapshot.exists) return fail("Podcast not found.", 404);

    if (await slugTaken(parsed.value.slug, id)) {
      return fail("This podcast slug is already in use.", 409);
    }

    await ref.update({
      ...parsed.value,
      updatedAt: FieldValue.serverTimestamp(),
    });

    return NextResponse.json({
      success: true,
      podcast: { id, ...parsed.value },
    });
  } catch (error) {
    console.error("PATCH podcast failed:", error);
    return fail("Could not update the podcast.", 500);
  }
}

export async function DELETE(request: NextRequest) {
  const admin = await requireAdminSession();

  if (!admin) return unauthorized();

  const id = text(request.nextUrl.searchParams.get("id"), 200);

  if (!id || id.includes("/")) {
    return fail("Podcast id is required.");
  }

  try {
    const ref = adminDb.collection(COLLECTION).doc(id);
    const snapshot = await ref.get();

    if (!snapshot.exists) return fail("Podcast not found.", 404);

    await ref.delete();

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE podcast failed:", error);
    return fail("Could not delete the podcast.", 500);
  }
}
