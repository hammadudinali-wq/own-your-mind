import { NextRequest, NextResponse } from "next/server";
import { adminDb } from "@/lib/firebase-admin";
import { requireRoleSession } from "@/lib/admin-session";
import { FieldValue } from "firebase-admin/firestore";

function makeSlug(value: string) {
  return value.toLowerCase().trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function normalizeAuthorLink(value: unknown): string | null {
  const raw = String(value ?? "").trim();
  if (!raw) return null;
  const candidate = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
  try {
    const parsed = new URL(candidate);
    if ((parsed.protocol === "https:" || parsed.protocol === "http:") && parsed.hostname && !/\s/.test(parsed.hostname)) {
      return parsed.href;
    }
  } catch {
    return null;
  }
  return null;
}

async function authorize(roles: ("administrator" | "editor" | "author")[]) {
  const session = await requireRoleSession(roles);
  return Boolean(session);
}

export async function GET() {
  try {
    if (!(await authorize(["administrator", "editor", "author"]))) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const snapshot = await adminDb.collection("authors").get();
    const authors = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    return NextResponse.json({ authors });
  } catch (error) {
    console.error("Authors GET error:", error);
    return NextResponse.json({ error: "Could not load authors" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    if (!(await authorize(["administrator", "editor"]))) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const body = await request.json();
    const name = String(body.name || "").trim();
    const link = normalizeAuthorLink(body.link ?? body.authorLink);
    const email = String(body.email || "").trim();
    const bio = String(body.bio || "").trim();
    const image = String(body.image || "").trim();

    if (!name || (!link && (!email || !bio))) {
      return NextResponse.json(
        { error: "Author name is required. Without a link, email and bio are also required." },
        { status: 400 }
      );
    }

    const slug = makeSlug(name);
    const existing = await adminDb.collection("authors")
      .where("slug", "==", slug).limit(1).get();

    if (!existing.empty) {
      return NextResponse.json(
        { error: "An author with this name already exists" },
        { status: 409 }
      );
    }

    const ref = await adminDb.collection("authors").add({
      name, link, email, bio, image, slug,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    });

    return NextResponse.json({ success: true, id: ref.id, slug });
  } catch (error) {
    console.error("Authors POST error:", error);
    return NextResponse.json({ error: "Could not create author" }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    if (!(await authorize(["administrator", "editor"]))) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const body = await request.json();
    const id = String(body.id || "").trim();
    const name = String(body.name || "").trim();
    const link = normalizeAuthorLink(body.link ?? body.authorLink);
    const email = String(body.email || "").trim();
    const bio = String(body.bio || "").trim();
    const image = String(body.image || "").trim();

    if (!id || !name || (!link && (!email || !bio))) {
      return NextResponse.json(
        { error: "Author ID and name are required. Without a link, email and bio are also required." },
        { status: 400 }
      );
    }

    const ref = adminDb.collection("authors").doc(id);
    const doc = await ref.get();

    if (!doc.exists) {
      return NextResponse.json({ error: "Author not found" }, { status: 404 });
    }

    const slug = makeSlug(name);
    const duplicate = await adminDb.collection("authors")
      .where("slug", "==", slug).get();

    if (duplicate.docs.some((item) => item.id !== id)) {
      return NextResponse.json(
        { error: "Another author already uses this name" },
        { status: 409 }
      );
    }

    await ref.update({
      name, link, email, bio, image, slug,
      updatedAt: FieldValue.serverTimestamp(),
    });

    return NextResponse.json({ success: true, slug });
  } catch (error) {
    console.error("Authors PATCH error:", error);
    return NextResponse.json({ error: "Could not update author" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    if (!(await authorize(["administrator", "editor"]))) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const body = await request.json();
    const id = String(body.id || "").trim();

    if (!id) {
      return NextResponse.json({ error: "Author ID is required" }, { status: 400 });
    }

    await adminDb.collection("authors").doc(id).delete();
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Authors DELETE error:", error);
    return NextResponse.json({ error: "Could not delete author" }, { status: 500 });
  }
}
