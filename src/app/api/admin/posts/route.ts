import { NextRequest, NextResponse } from "next/server";
import { adminDb } from "@/lib/firebase-admin";
import { requireAdminSession, requireRoleSession } from "@/lib/admin-session";

const COLLECTION = "posts";
type PostStatus = "draft" | "pending" | "published" | "scheduled" | "trash";
type EditablePostStatus = Exclude<PostStatus, "trash">;
type PostInput = {
  author: { id: string; name: string; link: string; email: string; slug: string; bio: string; image: string };
  title: string; slug: string; excerpt: string; content: Record<string, unknown>;
  categoryId: string; category: string; categorySlug: string;
  featuredImage: { url: string; altText: string; caption: string } | null;
  tags: string[]; regions: string[]; seoTitle: string; metaDescription: string; status: EditablePostStatus; scheduledAt: string | null; customCss: string;
};
function text(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}
function slugify(value: string): string {
  return value.toLowerCase().trim().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}
function contentText(value: unknown): string {
  if (!value || typeof value !== "object" || Array.isArray(value)) return "";
  const node = value as Record<string, unknown>;
  const ownText = typeof node.text === "string" ? node.text : "";
  const children = Array.isArray(node.content)
    ? node.content.map(contentText).filter(Boolean).join(" ")
    : "";
  return [ownText, children].filter(Boolean).join(" ").replace(/\s+/g, " ").trim();
}
function unauthorized() { return NextResponse.json({ error: "Unauthorized access." }, { status: 401 }); }
function forbidden(message = "You do not have permission to perform this action.") {
  return NextResponse.json({ error: message }, { status: 403 });
}
function fail(message: string, status = 400) { return NextResponse.json({ error: message }, { status }); }
function isJson(request: NextRequest) { return request.headers.get("content-type")?.includes("application/json") ?? false; }
async function readJson(request: NextRequest): Promise<Record<string, unknown> | null> {
  if (!isJson(request)) return null;
  try {
    const data: unknown = await request.json();
    return data && typeof data === "object" && !Array.isArray(data) ? data as Record<string, unknown> : null;
  } catch { return null; }
}
function parseInput(body: Record<string, unknown>) {
  const title = text(body.title, 180);
  if (title.length < 3) return { ok: false as const, error: "Title must be at least 3 characters." };
  const slug = slugify(text(body.slug, 180) || title);
  if (!slug) return { ok: false as const, error: "Please enter a valid article slug." };
  const rawContent = body.content;
  if (!rawContent || typeof rawContent !== "object" || Array.isArray(rawContent)) {
    return { ok: false as const, error: "Valid article content is required." };
  }
  const excerpt = text(body.excerpt, 500);
  const seoTitle = text(body.seoTitle, 180) || title;
  const metaDescription =
    text(body.metaDescription ?? body.seoDescription, 300) ||
    text(excerpt, 300) ||
    contentText(rawContent).slice(0, 300);
  const rawImage = body.featuredImage;
  let featuredImage: PostInput["featuredImage"] = null;
  if (rawImage && typeof rawImage === "object" && !Array.isArray(rawImage)) {
    const image = rawImage as Record<string, unknown>;
    const url = text(image.url, 2000);
    if (url && !/^https?:\/\//i.test(url)) return { ok: false as const, error: "Featured image URL must be HTTP or HTTPS." };
    if (url) featuredImage = { url, altText: text(image.altText, 300), caption: text(image.caption, 500) };
  }
  const rawTags = Array.isArray(body.tags) ? body.tags : [];
  const tags = Array.from(new Set(rawTags.filter((tag): tag is string => typeof tag === "string")
    .map((tag) => tag.trim().slice(0, 40)).filter(Boolean))).slice(0, 20);
  const rawRegions = Array.isArray(body.regions) ? body.regions : [];
  const regions = Array.from(new Set(rawRegions.filter((region): region is string => typeof region === "string").map((region) => region.trim().slice(0, 80)).filter(Boolean))).slice(0, 40);
  const status: EditablePostStatus = body.status === "published" ? "published" : body.status === "pending" ? "pending" : body.status === "scheduled" ? "scheduled" : "draft";
  const rawScheduledAt = text(body.scheduledAt, 80);
  const scheduledDate = rawScheduledAt ? new Date(rawScheduledAt) : null;
  if (status === "scheduled" && (!scheduledDate || Number.isNaN(scheduledDate.getTime()) || scheduledDate.getTime() <= Date.now())) {
    return { ok: false as const, error: "A valid future schedule date and time is required." };
  }
  const scheduledAt = status === "scheduled" && scheduledDate ? scheduledDate.toISOString() : null;
  const rawAuthor = body.author && typeof body.author === "object" ? body.author as Record<string, unknown> : {};
  return {
    ok: true as const,
    value: {
      title, slug, excerpt, content: rawContent as Record<string, unknown>, customCss: text(body.customCss, 20000),
      categoryId: text(body.categoryId, 200), category: text(body.category, 80), categorySlug: text(body.categorySlug, 100),
      author: {
        id: text(rawAuthor.id, 200), name: text(rawAuthor.name, 100), link: text(rawAuthor.link, 2000), email: text(rawAuthor.email, 200),
        slug: text(rawAuthor.slug, 180), bio: text(rawAuthor.bio, 500), image: text(rawAuthor.image, 2000),
      },
      featuredImage, tags, regions, seoTitle, metaDescription, status, scheduledAt,
    } satisfies PostInput,
  };
}
function dateIso(value: unknown): string | null {
  const dateValue = value && typeof value === "object" && "toDate" in value
    ? (value as { toDate: () => Date }).toDate() : value;
  if (dateValue instanceof Date && !Number.isNaN(dateValue.getTime())) return dateValue.toISOString();
  if (typeof dateValue === "string" || typeof dateValue === "number") {
    const date = new Date(dateValue);
    return Number.isNaN(date.getTime()) ? null : date.toISOString();
  }
  return null;
}
function toPost(data: Record<string, unknown>, id: string) {
  const authorData = data.author && typeof data.author === "object" ? data.author as Record<string, unknown> : null;
  const status: PostStatus = data.trashed === true || data.status === "trash" ? "trash" : data.status === "published" ? "published" : data.status === "pending" ? "pending" : data.status === "scheduled" ? "scheduled" : "draft";
  return {
    id, title: text(data.title, 180), slug: text(data.slug, 180), excerpt: text(data.excerpt, 500),
    content: data.content ?? {}, customCss: text(data.customCss, 20000), categoryId: text(data.categoryId, 200), category: text(data.category, 80),
    categorySlug: text(data.categorySlug, 100), featuredImage: data.featuredImage ?? null,
    tags: Array.isArray(data.tags) ? data.tags : [],
    regions: Array.isArray(data.regions) ? data.regions : [],
    seoTitle: text(data.seoTitle, 180) || text(data.title, 180),
    metaDescription:
      text(data.metaDescription, 300) ||
      text(data.seoDescription, 300) ||
      text(data.excerpt, 300) ||
      contentText(data.content).slice(0, 300),
    seoDescription: text(data.metaDescription, 300) || text(data.seoDescription, 300),
    author: authorData ? {
      id: text(authorData.id, 200), name: text(authorData.name, 100), link: text(authorData.link, 2000), email: text(authorData.email, 200),
      slug: text(authorData.slug, 180), bio: text(authorData.bio, 500), image: text(authorData.image, 2000),
    } : null,
    authorId: text(data.authorId, 200), status, trashed: status === "trash" || data.trashed === true,
    createdAt: dateIso(data.createdAt), updatedAt: dateIso(data.updatedAt), publishedAt: dateIso(data.publishedAt), scheduledAt: dateIso(data.scheduledAt),
  };
}
async function slugTaken(slug: string, exceptId?: string): Promise<boolean> {
  const snapshot = await adminDb.collection(COLLECTION).where("slug", "==", slug).get();
  return snapshot.docs.some((doc) => doc.id !== exceptId);
}
async function validateCategory(categoryId: string) {
  if (!categoryId) return null;
  const doc = await adminDb.collection("categories").doc(categoryId).get();
  if (!doc.exists) return { ok: false as const, error: "Selected category does not exist." };
  const data = doc.data()!;
  if (data.status === "hidden" || data.isActive === false) return { ok: false as const, error: "Selected category is not active." };
  return { ok: true as const, name: text(data.name ?? data.title, 80), slug: text(data.slug, 100) };
}

export async function GET(request: NextRequest) {
  const user = await requireRoleSession(["administrator", "editor", "author"]);
  if (!user) return unauthorized();
  try {
    const id = text(request.nextUrl.searchParams.get("id"), 200);
    if (id) {
      const doc = await adminDb.collection(COLLECTION).doc(id).get();
      if (!doc.exists) return fail("Article not found.", 404);
      const data = doc.data()!;
      if (user.role === "author" && data.authorId !== user.uid) return forbidden("You can only access your own articles.");
      return NextResponse.json({ post: toPost(data, doc.id) }, { headers: { "Cache-Control": "no-store" } });
    }
    const snapshot = user.role === "author"
      ? await adminDb.collection(COLLECTION).where("authorId", "==", user.uid).get()
      : await adminDb.collection(COLLECTION).get();
    const posts = snapshot.docs.map((doc) => toPost(doc.data(), doc.id))
      .sort((a, b) => (b.updatedAt ? new Date(b.updatedAt).getTime() : 0) - (a.updatedAt ? new Date(a.updatedAt).getTime() : 0));
    return NextResponse.json({ posts }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("GET posts failed:", error);
    return fail("Could not load articles.", 500);
  }
}

export async function POST(request: NextRequest) {
  const user = await requireRoleSession(["administrator", "editor", "author"]);
  if (!user) return unauthorized();
  const body = await readJson(request);
  if (!body) return fail("Invalid request.", 415);
  const parsed = parseInput(body);
  if (!parsed.ok) return fail(parsed.error);
  try {
    if (await slugTaken(parsed.value.slug)) return fail("This article slug is already in use.", 409);
    const category = await validateCategory(parsed.value.categoryId);
    if (category && !category.ok) return fail(category.error, 400);
    const status: PostStatus = user.role === "author" ? "pending" : parsed.value.status;
    const now = new Date();
    const postData = {
      ...parsed.value, status, category: category?.name ?? parsed.value.category,
      categorySlug: category?.slug ?? parsed.value.categorySlug,
      authorId: user.role === "author" ? user.uid : parsed.value.author.id,
      createdAt: now, updatedAt: now, publishedAt: status === "published" ? now : null,
      scheduledAt: status === "scheduled" ? new Date(parsed.value.scheduledAt!) : null,
      submittedAt: status === "pending" ? now : null,
    };
    const ref = await adminDb.collection(COLLECTION).add(postData);
    const saved = await ref.get();
    if (!saved.exists) return fail("Article was saved but could not be reloaded.", 500);
    return NextResponse.json({ post: toPost(saved.data()!, saved.id) }, { status: 201 });
  } catch (error) {
    console.error("POST posts failed:", error);
    return fail("Could not create the article.", 500);
  }
}

export async function PATCH(request: NextRequest) {
  const user = await requireRoleSession(["administrator", "editor", "author"]);
  if (!user) return unauthorized();
  const body = await readJson(request);
  if (!body) return fail("Invalid request.", 415);
  const id = text(body.id, 200);
  if (!id) return fail("Article ID is required.");

  if (body.action === "restore") {
    if (user.role !== "administrator" && user.role !== "editor") {
      return forbidden("Editor access is required to restore articles.");
    }

    try {
      const ref = adminDb.collection(COLLECTION).doc(id);
      const doc = await ref.get();
      if (!doc.exists) return fail("Article not found.", 404);

      const oldData = doc.data()!;
      if (oldData.trashed !== true && oldData.status !== "trash") {
        return fail("This article is not in Trash.", 400);
      }

      const previousStatus = oldData.trashedFromStatus;
      const restoredStatus: EditablePostStatus =
        previousStatus === "published" ? "published" :
        previousStatus === "pending" ? "pending" : previousStatus === "scheduled" ? "scheduled" : "draft";

      await ref.update({
        status: restoredStatus,
        trashed: false,
        trashedAt: null,
        trashedFromStatus: null,
        updatedAt: new Date(),
      });

      return NextResponse.json({ success: true, status: restoredStatus });
    } catch (error) {
      console.error("Restore article failed:", error);
      return fail("Could not restore the article.", 500);
    }
  }

  const parsed = parseInput(body);
  if (!parsed.ok) return fail(parsed.error);
  try {
    const ref = adminDb.collection(COLLECTION).doc(id);
    const oldDoc = await ref.get();
    if (!oldDoc.exists) return fail("Article not found.", 404);
    const oldData = oldDoc.data()!;
    if (user.role === "author" && oldData.authorId !== user.uid) return forbidden("You can only edit your own articles.");
    if (await slugTaken(parsed.value.slug, id)) return fail("This article slug is already in use.", 409);
    const category = await validateCategory(parsed.value.categoryId);
    if (category && !category.ok) return fail(category.error, 400);
    const wasPublished = oldData.status === "published";
    const status: PostStatus = user.role === "author" ? "pending" : parsed.value.status;
    const now = new Date();
    const updateData: Record<string, unknown> = {
      ...parsed.value, authorId: user.role === "author" ? user.uid : parsed.value.author.id,
      status, category: category?.name ?? parsed.value.category, categorySlug: category?.slug ?? parsed.value.categorySlug,
      updatedAt: now,
      publishedAt: status === "published" ? (wasPublished && oldData.publishedAt ? oldData.publishedAt : now) : null,
      scheduledAt: status === "scheduled" ? new Date(parsed.value.scheduledAt!) : null,
    };
    if (status === "pending") updateData.submittedAt = now;
    await ref.update(updateData);
    const updated = await ref.get();
    if (!updated.exists) return fail("Could not reload the updated article.", 500);
    return NextResponse.json({ post: toPost(updated.data()!, updated.id) });
  } catch (error) {
    console.error("PATCH posts failed:", error);
    return fail("Could not update the article.", 500);
  }
}

export async function DELETE(request: NextRequest) {
  const user = await requireRoleSession(["administrator", "editor"]);
  if (!user) return forbidden("Editor access required.");

  const id = text(request.nextUrl.searchParams.get("id"), 200);
  if (!id) return fail("Article ID is required.");

  const permanent = request.nextUrl.searchParams.get("permanent") === "1";

  try {
    const ref = adminDb.collection(COLLECTION).doc(id);
    const doc = await ref.get();
    if (!doc.exists) return fail("Article not found.", 404);

    const data = doc.data()!;

    if (permanent) {
      if (data.trashed !== true && data.status !== "trash") {
        return fail("Only articles in Trash can be permanently deleted.", 400);
      }

      await ref.delete();
      return NextResponse.json({ success: true, permanentlyDeleted: true });
    }

    if (data.trashed === true || data.status === "trash") {
      return fail("This article is already in Trash.", 400);
    }

    await ref.update({
      trashed: true,
      trashedFromStatus:
        data.status === "published" || data.status === "pending"
          ? data.status
          : "draft",
      status: "trash",
      trashedAt: new Date(),
      updatedAt: new Date(),
    });

    return NextResponse.json({ success: true, trashed: true });
  } catch (error) {
    console.error("DELETE posts failed:", error);
    return fail("Could not update the article.", 500);
  }
}
