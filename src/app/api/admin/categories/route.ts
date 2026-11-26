import { NextRequest, NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import type { DocumentData } from "firebase-admin/firestore";
import { adminDb } from "@/lib/firebase-admin";
import { requireAdminSession } from "@/lib/admin-session";

const COLLECTION = "categories";

type Status = "active" | "hidden";

type CategoryInput = {
  name: string;
  slug: string;
  description: string;
  status: Status;
};

type ParseResult = { ok: true; value: CategoryInput } | { ok: false; error: string };

/* ---------- HELPERS ---------- */
function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function text(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function unauthorized() {
  return NextResponse.json({ error: "Unauthorized access." }, { status: 401 });
}

function fail(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

function isJson(request: NextRequest) {
  return request.headers.get("content-type")?.includes("application/json") ?? false;
}

async function readJson(request: NextRequest): Promise<Record<string, unknown> | null> {
  if (!isJson(request)) return null;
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

function parseInput(body: Record<string, unknown>): ParseResult {
  const name = text(body.name, 60);
  if (name.length < 2) {
    return { ok: false, error: "Category name must be at least 2 characters." };
  }

  const slug = slugify(text(body.slug, 80) || name);
  if (!slug) {
    return { ok: false, error: "Please enter a valid slug." };
  }

  return {
    ok: true,
    value: {
      name,
      slug,
      description: text(body.description, 300),
      status: body.status === "hidden" ? "hidden" : "active",
    },
  };
}

function toCategory(id: string, data: DocumentData, articleCount?: number) {
  const name = text(data.name ?? data.title, 80);
  const hidden = data.status === "hidden" || data.isActive === false;

  return {
    id,
    name,
    slug: text(data.slug, 100) || slugify(name),
    description: text(data.description, 300),
    status: (hidden ? "hidden" : "active") as Status,
    ...(articleCount === undefined ? {} : { articleCount }),
  };
}

function createdMillis(data: DocumentData): number {
  const value = data.createdAt;
  return value && typeof value.toMillis === "function" ? value.toMillis() : 0;
}

async function slugTaken(slug: string, exceptId?: string) {
  const snap = await adminDb.collection(COLLECTION).where("slug", "==", slug).limit(2).get();
  return snap.docs.some((doc) => doc.id !== exceptId);
}

/* Posts ko categories se milakar articles ginta hai */
async function articleStats(categories: { id: string; name: string; slug: string }[]) {
  const counts = new Map<string, number>();
  let unassigned = 0;

  try {
    const snap = await adminDb
      .collection("posts")
      .select("categoryId", "category", "categorySlug")
      .get();

    for (const doc of snap.docs) {
      const d = doc.data();
      const label = text(d.category, 80).toLowerCase();

      const match = categories.find(
        (c) =>
          (d.categoryId && c.id === d.categoryId) ||
          (d.categorySlug && c.slug === d.categorySlug) ||
          (label && (c.slug === label || c.name.toLowerCase() === label))
      );

      if (match) {
        counts.set(match.id, (counts.get(match.id) ?? 0) + 1);
      } else {
        unassigned += 1;
      }
    }
  } catch (error) {
    console.error("Could not read posts for category stats:", error);
  }

  return { counts, unassigned };
}

/* ---------- GET: list ---------- */
export async function GET() {
  const admin = await requireAdminSession();
  if (!admin) return unauthorized();

  try {
    const snap = await adminDb.collection(COLLECTION).get();

    const rows = snap.docs.map((doc) => {
      const data = doc.data();
      return { created: createdMillis(data), base: toCategory(doc.id, data) };
    });

    rows.sort((a, b) => b.created - a.created || a.base.name.localeCompare(b.base.name));

    const { counts, unassigned } = await articleStats(rows.map((r) => r.base));

    const categories = rows.map((r) => ({
      ...r.base,
      articleCount: counts.get(r.base.id) ?? 0,
    }));

    return NextResponse.json({ categories, unassignedArticles: unassigned });
  } catch (error) {
    console.error("GET categories failed:", error);
    return fail("Could not load categories.", 500);
  }
}

/* ---------- POST: create ---------- */
export async function POST(request: NextRequest) {
  const admin = await requireAdminSession();
  if (!admin) return unauthorized();

  const body = await readJson(request);
  if (!body) return fail("Invalid request.", 415);

  const parsed = parseInput(body);
  if (!parsed.ok) return fail(parsed.error);

  try {
    if (await slugTaken(parsed.value.slug)) {
      return fail("This slug is already used by another category.", 409);
    }

    const ref = await adminDb.collection(COLLECTION).add({
      ...parsed.value,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    });

    return NextResponse.json({ category: toCategory(ref.id, parsed.value, 0) }, { status: 201 });
  } catch (error) {
    console.error("POST category failed:", error);
    return fail("Could not add the category.", 500);
  }
}

/* ---------- PATCH: edit ---------- */
export async function PATCH(request: NextRequest) {
  const admin = await requireAdminSession();
  if (!admin) return unauthorized();

  const body = await readJson(request);
  if (!body) return fail("Invalid request.", 415);

  const id = text(body.id, 200);
  if (!id || id.includes("/")) return fail("Category id is required.");

  const parsed = parseInput(body);
  if (!parsed.ok) return fail(parsed.error);

  try {
    const ref = adminDb.collection(COLLECTION).doc(id);
    const snap = await ref.get();
    if (!snap.exists) return fail("Category not found.", 404);

    if (await slugTaken(parsed.value.slug, id)) {
      return fail("This slug is already used by another category.", 409);
    }

    await ref.update({ ...parsed.value, updatedAt: FieldValue.serverTimestamp() });

    return NextResponse.json({ category: toCategory(id, parsed.value) });
  } catch (error) {
    console.error("PATCH category failed:", error);
    return fail("Could not update the category.", 500);
  }
}

/* ---------- DELETE ---------- */
export async function DELETE(request: NextRequest) {
  const admin = await requireAdminSession();
  if (!admin) return unauthorized();

  if (!isJson(request)) return fail("Invalid request.", 415);

  const id = text(request.nextUrl.searchParams.get("id"), 200);
  if (!id || id.includes("/")) return fail("Category id is required.");

  try {
    const ref = adminDb.collection(COLLECTION).doc(id);
    const snap = await ref.get();
    if (!snap.exists) return fail("Category not found.", 404);

    await ref.delete();

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE category failed:", error);
    return fail("Could not delete the category.", 500);
  }
}