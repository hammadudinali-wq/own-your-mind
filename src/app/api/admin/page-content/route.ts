import { NextRequest, NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { adminDb } from "@/lib/firebase-admin";
import { requireAdminSession } from "@/lib/admin-session";
import {
  DEFAULT_EDITORIAL_PAGES,
  normalizeEditorialPageContent,
  type EditorialPageSlug,
} from "@/lib/editorial-page-content";

const SLUGS: EditorialPageSlug[] = [
  "about",
  "write-a-story",
  "privacy-policy",
];

function isSlug(value: unknown): value is EditorialPageSlug {
  return typeof value === "string" &&
    SLUGS.includes(value as EditorialPageSlug);
}

function unauthorized() {
  return NextResponse.json(
    { error: "Unauthorized access." },
    { status: 401 },
  );
}

export async function GET() {
  const admin = await requireAdminSession();
  if (!admin) return unauthorized();

  try {
    const entries = await Promise.all(
      SLUGS.map(async (slug) => {
        const snapshot = await adminDb
          .collection("websitePages")
          .doc(slug)
          .get();

        return [
          slug,
          snapshot.exists
            ? normalizeEditorialPageContent(
                snapshot.data()?.content,
                slug,
              )
            : DEFAULT_EDITORIAL_PAGES[slug],
        ] as const;
      }),
    );

    return NextResponse.json({
      success: true,
      pages: Object.fromEntries(entries),
    });
  } catch (error) {
    console.error("GET page content failed:", error);
    return NextResponse.json(
      { error: "Could not load page content." },
      { status: 500 },
    );
  }
}

export async function PUT(request: NextRequest) {
  const admin = await requireAdminSession();
  if (!admin) return unauthorized();

  let body: Record<string, unknown>;

  try {
    const parsed: unknown = await request.json();

    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return NextResponse.json(
        { error: "Invalid request." },
        { status: 400 },
      );
    }

    body = parsed as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request." },
      { status: 400 },
    );
  }

  if (!isSlug(body.slug)) {
    return NextResponse.json(
      { error: "Invalid page selected." },
      { status: 400 },
    );
  }

  const slug = body.slug;
  const content = normalizeEditorialPageContent(body.content, slug);

  if (!content.title.trim()) {
    return NextResponse.json(
      { error: "Page title cannot be empty." },
      { status: 400 },
    );
  }

  if (
    !Array.isArray(content.sections) ||
    content.sections.length > 30
  ) {
    return NextResponse.json(
      { error: "Please check the page sections." },
      { status: 400 },
    );
  }

  try {
    await adminDb
      .collection("websitePages")
      .doc(slug)
      .set(
        {
          content,
          updatedAt: FieldValue.serverTimestamp(),
          updatedBy: admin.uid,
        },
        { merge: true },
      );

    return NextResponse.json({
      success: true,
      slug,
      content,
    });
  } catch (error) {
    console.error("PUT page content failed:", error);
    return NextResponse.json(
      { error: "Could not save page content." },
      { status: 500 },
    );
  }
}
