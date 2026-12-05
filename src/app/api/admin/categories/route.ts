import { NextRequest, NextResponse } from "next/server";
import { adminDb } from "@/lib/firebase-admin";
import { requireAdminSession, requireRoleSession } from "@/lib/admin-session";

const COLLECTION = "categories";
type Status = "active" | "hidden";

function slugify(value: string) {
  return value.toLowerCase().trim().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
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
    return data && typeof data === "object" && !Array.isArray(data) ? data as Record<string, unknown> : null;
  } catch { return null; }
}
function parseInput(body: Record<string, unknown>) {
  const name = text(body.name, 60);
  if (name.length < 2) return { ok: false as const, error: "Category name must be at least 2 characters." };
  const slug = slugify(text(body.slug, 80) || name);
  if (!slug) return { ok: false as const, error: "Please enter a valid slug." };
  return {
    ok: true as const,
    value: {
      name, slug, description: text(body.description, 300),
      status: (body.status === "hidden" ? "hidden" : "active") as Status,
    },
  };
}
function toCategory(data: Record<string, unknown>, id: string, articleCount?: number) {
  const name = text(data.name ?? data.title, 80);
  const hidden = data.status === "hidden" || data.isActive === false;
  return {
    id, name, slug: text(data.slug, 100) || slugify(name),
    description: text(data.description, 300),
    status: (hidden ? "hidden" : "active") as Status,
    ...(articleCount === undefined ? {} : { articleCount }),
  };
}
async function slugTaken(slug: string, exceptId?: string) {
  const snapshot = await adminDb.collection(COLLECTION).where("slug", "==", slug).get();
  return snapshot.docs.some((doc) => doc.id !== exceptId);
}
async function articleStats(categories: { id: string; name: string; slug: string }[]) {
  const counts = new Map<string, number>();
  let unassigned = 0;
  try {
    const snapshot = await adminDb.collection("posts").get();
    for (const doc of snapshot.docs) {
      const post = doc.data();
      const label = text(post.category, 80).toLowerCase();
      const match = categories.find((category) =>
        (post.categoryId && category.id === String(post.categoryId)) ||
        (post.categorySlug && category.slug === post.categorySlug) ||
        (label && (category.slug === label || category.name.toLowerCase() === label))
      );
      if (match) counts.set(match.id, (counts.get(match.id) ?? 0) + 1);
      else unassigned++;
    }
  } catch (error) {
    console.error("Could not read posts for category stats:", error);
  }
  return { counts, unassigned };
}

export async function GET() {
  const user = await requireRoleSession(["administrator", "editor", "author"]);
  if (!user) return unauthorized();
  try {
    const snapshot = await adminDb.collection(COLLECTION).get();
    const rows = snapshot.docs.map((doc) => ({
      created: doc.data().createdAt?.toDate?.()?.getTime?.() ?? 0,
      base: toCategory(doc.data(), doc.id),
    }));
    rows.sort((a, b) => b.created - a.created || a.base.name.localeCompare(b.base.name));
    const { counts, unassigned } = await articleStats(rows.map((row) => row.base));
    const categories = rows.map((row) => ({ ...row.base, articleCount: counts.get(row.base.id) ?? 0 }));
    return NextResponse.json({ categories, unassignedArticles: unassigned });
  } catch (error) {
    console.error("GET categories failed:", error);
    return fail("Could not load categories.", 500);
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
    if (await slugTaken(parsed.value.slug)) return fail("This slug is already used by another category.", 409);
    const now = new Date();
    const ref = await adminDb.collection(COLLECTION).add({ ...parsed.value, createdAt: now, updatedAt: now });
    const saved = await ref.get();
    if (!saved.exists) return fail("Category was saved but could not be reloaded.", 500);
    return NextResponse.json({ category: toCategory(saved.data()!, saved.id, 0) }, { status: 201 });
  } catch (error) {
    console.error("POST category failed:", error);
    return fail("Could not add the category.", 500);
  }
}

export async function PATCH(request: NextRequest) {
  const admin = await requireAdminSession();
  if (!admin) return unauthorized();
  const body = await readJson(request);
  if (!body) return fail("Invalid request.", 415);
  const id = text(body.id, 200);
  if (!id) return fail("Category id is required.");
  const parsed = parseInput(body);
  if (!parsed.ok) return fail(parsed.error);
  try {
    const ref = adminDb.collection(COLLECTION).doc(id);
    const exists = await ref.get();
    if (!exists.exists) return fail("Category not found.", 404);
    if (await slugTaken(parsed.value.slug, id)) return fail("This slug is already used by another category.", 409);
    await ref.update({ ...parsed.value, updatedAt: new Date() });
    const updated = await ref.get();
    return NextResponse.json({ category: toCategory(updated.data()!, updated.id) });
  } catch (error) {
    console.error("PATCH category failed:", error);
    return fail("Could not update the category.", 500);
  }
}

export async function DELETE(request: NextRequest) {
  const admin = await requireAdminSession();
  if (!admin) return unauthorized();
  if (!isJson(request)) return fail("Invalid request.", 415);
  const id = text(request.nextUrl.searchParams.get("id"), 200);
  if (!id) return fail("Category id is required.");
  try {
    const ref = adminDb.collection(COLLECTION).doc(id);
    const doc = await ref.get();
    if (!doc.exists) return fail("Category not found.", 404);
    await ref.delete();
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE category failed:", error);
    return fail("Could not delete the category.", 500);
  }
}
