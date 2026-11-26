import { NextRequest, NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { adminDb } from "@/lib/firebase-admin";
import { requireAdminSession } from "@/lib/admin-session";


function clean(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 75) || "personal-story";
}

function serialize(doc: FirebaseFirestore.QueryDocumentSnapshot) {
  const data = doc.data();

  const date = (value: unknown) => {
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
    id: doc.id,
    title: data.title ?? "",
    slug: data.slug ?? "",
    excerpt: data.excerpt ?? "",
    content: data.content ?? "",
    authorName: data.authorName ?? "",
    authorDisplayName: data.authorDisplayName ?? "Anonymous",
    authorEmail: data.authorEmail ?? "",
    isAnonymous: data.isAnonymous === true,
    status: data.status ?? "pending",
    createdAt: date(data.createdAt),
    updatedAt: date(data.updatedAt),
    publishedAt: date(data.publishedAt),
  };
}

export async function GET() {
  try {
    const admin = await requireAdminSession();

    if (!admin) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const snapshot = await adminDb.collection("personalStories").get();

    const stories = snapshot.docs
      .map(serialize)
      .sort((a, b) => (b.createdAt ?? "").localeCompare(a.createdAt ?? ""));

    return NextResponse.json({ success: true, stories });
  } catch (error) {
    console.error("Admin stories GET error:", error);
    return NextResponse.json(
      { success: false, message: "Could not load stories." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const admin = await requireAdminSession();

    if (!admin) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const body: unknown = await request.json();

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json(
        { success: false, message: "Invalid request." },
        { status: 400 }
      );
    }

    const data = body as Record<string, unknown>;
    const id = clean(data.id);
    const action = clean(data.action);

    if (!id) {
      return NextResponse.json(
        { success: false, message: "Story ID is required." },
        { status: 400 }
      );
    }

    const ref = adminDb.collection("personalStories").doc(id);
    const story = await ref.get();

    if (!story.exists) {
      return NextResponse.json(
        { success: false, message: "Story not found." },
        { status: 404 }
      );
    }

    if (action === "approve") {
      const title = clean(data.title) || clean(story.data()?.title);
      const content = clean(data.content) || clean(story.data()?.content);

      if (title.length < 8 || title.length > 120 || content.length < 100 || content.length > 12000) {
        return NextResponse.json(
          { success: false, message: "Title or story content is invalid." },
          { status: 400 }
        );
      }

      const baseSlug = slugify(title);
      let slug = baseSlug;
      let suffix = 2;

      while (true) {
        const existing = await adminDb
          .collection("personalStories")
          .where("slug", "==", slug)
          .limit(1)
          .get();

        if (existing.empty || existing.docs[0].id === id) break;

        slug = `${baseSlug}-${suffix}`;
        suffix += 1;
      }

      const excerpt = content.replace(/\s+/g, " ").slice(0, 177);
      await ref.update({
        title,
        content,
        slug,
        excerpt: content.length > 180 ? `${excerpt}...` : excerpt,
        status: "approved",
        publishedAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
      });

      return NextResponse.json({
        success: true,
        message: "Story approved and published.",
      });
    }

    if (action === "reject") {
      await ref.update({
        status: "rejected",
        publishedAt: null,
        updatedAt: FieldValue.serverTimestamp(),
      });

      return NextResponse.json({
        success: true,
        message: "Story rejected.",
      });
    }

    if (action === "edit") {
      const title = clean(data.title);
      const content = clean(data.content);

      if (title.length < 8 || title.length > 120 || content.length < 100 || content.length > 12000) {
        return NextResponse.json(
          { success: false, message: "Title or story content is invalid." },
          { status: 400 }
        );
      }

      const excerpt = content.replace(/\s+/g, " ").slice(0, 177);

      await ref.update({
        title,
        content,
        excerpt: content.length > 180 ? `${excerpt}...` : excerpt,
        updatedAt: FieldValue.serverTimestamp(),
      });

      return NextResponse.json({
        success: true,
        message: "Story updated.",
      });
    }

    return NextResponse.json(
      { success: false, message: "Invalid action." },
      { status: 400 }
    );
  } catch (error) {
    console.error("Admin stories PATCH error:", error);
    return NextResponse.json(
      { success: false, message: "Could not update story." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const admin = await requireAdminSession();

    if (!admin) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const id = clean(request.nextUrl.searchParams.get("id"));

    if (!id) {
      return NextResponse.json(
        { success: false, message: "Story ID is required." },
        { status: 400 }
      );
    }

    const ref = adminDb.collection("personalStories").doc(id);
    const snapshot = await ref.get();

    if (!snapshot.exists) {
      return NextResponse.json(
        { success: false, message: "Story not found." },
        { status: 404 }
      );
    }

    await ref.delete();

    return NextResponse.json({
      success: true,
      message: "Story deleted.",
    });
  } catch (error) {
    console.error("Admin stories DELETE error:", error);
    return NextResponse.json(
      { success: false, message: "Could not delete story." },
      { status: 500 }
    );
  }
}

