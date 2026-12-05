import { NextRequest, NextResponse } from "next/server";
import { adminDb } from "@/lib/firebase-admin";
import { requireAdminSession } from "@/lib/admin-session";
import { FieldValue } from "firebase-admin/firestore";

function makeSlug(value: string) {
  return value.toLowerCase().trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

async function authorize() {
  const session = await requireAdminSession();
  return Boolean(session);
}

export async function GET() {
  try {
    if (!(await authorize())) {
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
    if (!(await authorize())) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const body = await request.json();
    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim();
    const bio = String(body.bio || "").trim();
    const image = String(body.image || "").trim();

    if (!name || !email || !bio) {
      return NextResponse.json(
        { error: "Name, email and bio are required" },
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
      name, email, bio, image, slug,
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
    if (!(await authorize())) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const body = await request.json();
    const id = String(body.id || "").trim();
    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim();
    const bio = String(body.bio || "").trim();
    const image = String(body.image || "").trim();

    if (!id || !name || !email || !bio) {
      return NextResponse.json(
        { error: "Author ID, name, email and bio are required" },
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
      name, email, bio, image, slug,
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
    if (!(await authorize())) {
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
