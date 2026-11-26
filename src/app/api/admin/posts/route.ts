
import { NextRequest, NextResponse } from "next/server";
import { FieldValue, type DocumentData } from "firebase-admin/firestore";

import { adminDb } from "@/lib/firebase-admin";
import { requireAdminSession } from "@/lib/admin-session";

const COLLECTION = "posts";
const CATEGORY_COLLECTION = "categories";

type PostStatus = "draft" | "published";

type PostInput = {
  title: string;
  slug: string;
  excerpt: string;
  content: Record<string, unknown>;
  categoryId: string;
  category: string;
  categorySlug: string;
  featuredImage: {
    url: string;
    altText: string;
    caption: string;
  } | null;
  tags: string[];
  seoTitle: string;
  seoDescription: string;
  status: PostStatus;
};

type ParseResult =
  | { ok: true; value: PostInput }
  | { ok: false; error: string };

type CategoryResult =
  | { ok: true; name: string; slug: string }
  | { ok: false; error: string };

function text(value: unknown, max: number): string {
  return typeof value === "string"
    ? value.trim().slice(0, max)
    : "";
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

function isJson(request: NextRequest): boolean {
  return (
    request.headers.get("content-type")?.includes("application/json") ??
    false
  );
}

async function readJson(
  request: NextRequest
): Promise<Record<string, unknown> | null> {
  if (!isJson(request)) return null;

  try {
    const data: unknown = await request.json();

    if (
      data &&
      typeof data === "object" &&
      !Array.isArray(data)
    ) {
      return data as Record<string, unknown>;
    }

    return null;
  } catch {
    return null;
  }
}

function parseInput(
  body: Record<string, unknown>
): ParseResult {
  const title = text(body.title, 180);

  if (title.length < 3) {
    return {
      ok: false,
      error: "Title must be at least 3 characters.",
    };
  }

  const slug = slugify(text(body.slug, 180) || title);

  if (!slug) {
    return {
      ok: false,
      error: "Please enter a valid article slug.",
    };
  }

  const rawContent = body.content;

  if (
    !rawContent ||
    typeof rawContent !== "object" ||
    Array.isArray(rawContent)
  ) {
    return {
      ok: false,
      error: "Valid article content is required.",
    };
  }

  const rawImage = body.featuredImage;

  let featuredImage: PostInput["featuredImage"] = null;

  if (
    rawImage &&
    typeof rawImage === "object" &&
    !Array.isArray(rawImage)
  ) {
    const image = rawImage as Record<string, unknown>;
    const url = text(image.url, 2000);

    if (url && !/^https?:\/\//i.test(url)) {
      return {
        ok: false,
        error: "Featured image URL must be HTTP or HTTPS.",
      };
    }

    if (url) {
      featuredImage = {
        url,
        altText: text(image.altText, 300),
        caption: text(image.caption, 500),
      };
    }
  }

  const rawTags = Array.isArray(body.tags)
    ? body.tags
    : [];

  const tags = Array.from(
    new Set(
      rawTags
        .filter(
          (tag): tag is string => typeof tag === "string"
        )
        .map((tag) => tag.trim().slice(0, 40))
        .filter(Boolean)
    )
  ).slice(0, 20);

  const status: PostStatus =
    body.status === "published" ? "published" : "draft";

  return {
    ok: true,
    value: {
      title,
      slug,
      excerpt: text(body.excerpt, 500),
      content: rawContent as Record<string, unknown>,
      categoryId: text(body.categoryId, 200),
      category: text(body.category, 80),
      categorySlug: text(body.categorySlug, 100),
      featuredImage,
      tags,
      seoTitle: text(body.seoTitle, 180),
      seoDescription: text(body.seoDescription, 300),
      status,
    },
  };
}

async function slugTaken(
  slug: string,
  exceptId?: string
): Promise<boolean> {
  const snapshot = await adminDb
    .collection(COLLECTION)
    .where("slug", "==", slug)
    .limit(2)
    .get();

  return snapshot.docs.some(
    (doc) => doc.id !== exceptId
  );
}

async function validateCategory(
  categoryId: string
): Promise<CategoryResult | null> {
  if (!categoryId) return null;

  const snapshot = await adminDb
    .collection(CATEGORY_COLLECTION)
    .doc(categoryId)
    .get();

  if (!snapshot.exists) {
    return {
      ok: false,
      error: "Selected category does not exist.",
    };
  }

  const data = snapshot.data() as DocumentData;

  if (
    data.status === "hidden" ||
    data.isActive === false
  ) {
    return {
      ok: false,
      error: "Selected category is not active.",
    };
  }

  return {
    ok: true,
    name: text(data.name ?? data.title, 80),
    slug: text(data.slug, 100),
  };
}

function toPost(id: string, data: DocumentData) {
  return {
    id,
    title: text(data.title, 180),
    slug: text(data.slug, 180),
    excerpt: text(data.excerpt, 500),
    content: data.content ?? {},
    categoryId: text(data.categoryId, 200),
    category: text(data.category, 80),
    categorySlug: text(data.categorySlug, 100),
    featuredImage: data.featuredImage ?? null,
    tags: Array.isArray(data.tags) ? data.tags : [],
    seoTitle: text(data.seoTitle, 180),
    seoDescription: text(data.seoDescription, 300),
    status:
      data.status === "published" ? "published" : "draft",
    createdAt:
      data.createdAt?.toDate?.()?.toISOString?.() ?? null,
    updatedAt:
      data.updatedAt?.toDate?.()?.toISOString?.() ?? null,
    publishedAt:
      data.publishedAt?.toDate?.()?.toISOString?.() ?? null,
  };
}

/* GET: List posts or retrieve one post */

export async function GET(request: NextRequest) {
  const admin = await requireAdminSession();

  if (!admin) return unauthorized();

  try {
    const id = text(
      request.nextUrl.searchParams.get("id"),
      200
    );

    if (id) {
      if (id.includes("/")) {
        return fail("Invalid article ID.");
      }

      const snapshot = await adminDb
        .collection(COLLECTION)
        .doc(id)
        .get();

      if (!snapshot.exists) {
        return fail("Article not found.", 404);
      }

      return NextResponse.json({
        post: toPost(snapshot.id, snapshot.data()!),
      });
    }

    const snapshot = await adminDb
      .collection(COLLECTION)
      .get();

    const posts = snapshot.docs
      .map((doc) => toPost(doc.id, doc.data()))
      .sort((a, b) => {
        const aTime = a.updatedAt
          ? new Date(a.updatedAt).getTime()
          : 0;

        const bTime = b.updatedAt
          ? new Date(b.updatedAt).getTime()
          : 0;

        return bTime - aTime;
      });

    return NextResponse.json({ posts });
  } catch (error) {
    console.error("GET posts failed:", error);
    return fail("Could not load articles.", 500);
  }
}

/* POST: Create article */

export async function POST(request: NextRequest) {
  const admin = await requireAdminSession();

  if (!admin) return unauthorized();

  const body = await readJson(request);

  if (!body) {
    return fail("Invalid request.", 415);
  }

  const parsed = parseInput(body);

  if (!parsed.ok) {
    return fail(parsed.error);
  }

  try {
    if (await slugTaken(parsed.value.slug)) {
      return fail(
        "This article slug is already in use.",
        409
      );
    }

    const category = await validateCategory(
      parsed.value.categoryId
    );

    if (category && !category.ok) {
      return fail(category.error, 400);
    }

    const postData = {
      ...parsed.value,
      category:
        category?.name ?? parsed.value.category,
      categorySlug:
        category?.slug ?? parsed.value.categorySlug,
      authorId: admin.uid,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
      publishedAt:
        parsed.value.status === "published"
          ? FieldValue.serverTimestamp()
          : null,
    };

    const ref = await adminDb
      .collection(COLLECTION)
      .add(postData);

    const snapshot = await ref.get();

    return NextResponse.json(
      {
        post: toPost(ref.id, snapshot.data()!),
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST posts failed:", error);
    return fail("Could not create the article.", 500);
  }
}

/* PATCH: Update article */

export async function PATCH(request: NextRequest) {
  const admin = await requireAdminSession();

  if (!admin) return unauthorized();

  const body = await readJson(request);

  if (!body) {
    return fail("Invalid request.", 415);
  }

  const id = text(body.id, 200);

  if (!id || id.includes("/")) {
    return fail("Article ID is required.");
  }

  const parsed = parseInput(body);

  if (!parsed.ok) {
    return fail(parsed.error);
  }

  try {
    const ref = adminDb
      .collection(COLLECTION)
      .doc(id);

    const existing = await ref.get();

    if (!existing.exists) {
      return fail("Article not found.", 404);
    }

    if (await slugTaken(parsed.value.slug, id)) {
      return fail(
        "This article slug is already in use.",
        409
      );
    }

    const category = await validateCategory(
      parsed.value.categoryId
    );

    if (category && !category.ok) {
      return fail(category.error, 400);
    }

    const oldData = existing.data()!;
    const wasPublished = oldData.status === "published";

    const updateData: Record<string, unknown> = {
      ...parsed.value,
      category:
        category?.name ?? parsed.value.category,
      categorySlug:
        category?.slug ?? parsed.value.categorySlug,
      updatedAt: FieldValue.serverTimestamp(),
      publishedAt:
        parsed.value.status === "published"
          ? wasPublished && oldData.publishedAt
            ? oldData.publishedAt
            : FieldValue.serverTimestamp()
          : null,
    };

    await ref.update(updateData);

    const updated = await ref.get();

    return NextResponse.json({
      post: toPost(updated.id, updated.data()!),
    });
  } catch (error) {
    console.error("PATCH posts failed:", error);
    return fail("Could not update the article.", 500);
  }
}

/* DELETE: Delete article */

export async function DELETE(request: NextRequest) {
  const admin = await requireAdminSession();

  if (!admin) return unauthorized();

  const id = text(
    request.nextUrl.searchParams.get("id"),
    200
  );

  if (!id || id.includes("/")) {
    return fail("Article ID is required.");
  }

  try {
    const ref = adminDb
      .collection(COLLECTION)
      .doc(id);

    const snapshot = await ref.get();

    if (!snapshot.exists) {
      return fail("Article not found.", 404);
    }

    await ref.delete();

    return NextResponse.json({
      success: true,
    });
  } catch (error) {
    console.error("DELETE posts failed:", error);
    return fail("Could not delete the article.", 500);
  }
}
