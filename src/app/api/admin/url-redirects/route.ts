import { NextRequest, NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { adminDb } from "@/lib/firebase-admin";
import { requireAdminSession } from "@/lib/admin-session";

const COLLECTION = "urlRedirects";

type RedirectInput = {
  id?: string;
  oldPath?: unknown;
  newPath?: unknown;
  statusCode?: unknown;
  active?: unknown;
};

function fail(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

function normalizePath(value: unknown): string | null {
  if (typeof value !== "string") return null;

  const input = value.trim();

  if (!input.startsWith("/") || input.startsWith("//")) return null;
  if (input.includes("\\") || /[\u0000-\u001f]/.test(input)) return null;

  try {
    const parsed = new URL(input, "https://internal.invalid");

    if (parsed.origin !== "https://internal.invalid") return null;
    if (parsed.pathname.split("/").some((part) => part === "." || part === "..")) {
      return null;
    }

    const pathname =
      parsed.pathname.length > 1
        ? parsed.pathname.replace(/\/+$/, "")
        : "/";

    return pathname + parsed.search;
  } catch {
    return null;
  }
}

function responseRow(id: string, data: FirebaseFirestore.DocumentData) {
  return {
    id,
    oldPath: data.oldPath ?? "",
    newPath: data.newPath ?? "",
    statusCode: data.statusCode === 301 ? 301 : 302,
    active: data.active === true,
    createdAt: data.createdAt?.toDate?.()?.toISOString?.() ?? null,
    updatedAt: data.updatedAt?.toDate?.()?.toISOString?.() ?? null,
  };
}

async function authorized() {
  return Boolean(await requireAdminSession());
}

export async function GET() {
  if (!(await authorized())) return fail("Unauthorized access.", 401);

  try {
    const snapshot = await adminDb.collection(COLLECTION).get();

    const redirects = snapshot.docs
      .map((doc) => responseRow(doc.id, doc.data()))
      .sort((a, b) => a.oldPath.localeCompare(b.oldPath));

    return NextResponse.json({ redirects });
  } catch (error) {
    console.error("GET URL redirects failed:", error);
    return fail("Could not load redirects.", 500);
  }
}

export async function POST(request: NextRequest) {
  if (!(await authorized())) return fail("Unauthorized access.", 401);

  let body: RedirectInput;

  try {
    body = await request.json() as RedirectInput;
  } catch {
    return fail("Invalid request body.");
  }

  const oldPath = normalizePath(body.oldPath);
  const newPath = normalizePath(body.newPath);
  const statusCode = body.statusCode === 301 ? 301 : body.statusCode === 302 ? 302 : null;

  if (!oldPath || !newPath) {
    return fail("Enter valid local paths beginning with /.");
  }

  if (!statusCode) return fail("Redirect type must be 301 or 302.");
  if (oldPath.split("?")[0] === newPath.split("?")[0]) {
    return fail("Old URL and new URL cannot be the same.");
  }

  try {
    const collection = adminDb.collection(COLLECTION);
    const duplicate = await collection.where("oldPath", "==", oldPath).limit(1).get();

    if (!duplicate.empty) return fail("This old URL already has a redirect.");

    const doc = collection.doc();

    await doc.set({
      oldPath,
      newPath,
      statusCode,
      active: body.active !== false,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    });

    return NextResponse.json({
      redirect: {
        id: doc.id,
        oldPath,
        newPath,
        statusCode,
        active: body.active !== false,
      },
    }, { status: 201 });
  } catch (error) {
    console.error("POST URL redirect failed:", error);
    return fail("Could not create redirect.", 500);
  }
}

export async function PUT(request: NextRequest) {
  if (!(await authorized())) return fail("Unauthorized access.", 401);

  let body: RedirectInput;

  try {
    body = await request.json() as RedirectInput;
  } catch {
    return fail("Invalid request body.");
  }

  if (typeof body.id !== "string" || !body.id.trim()) {
    return fail("Redirect ID is required.");
  }

  const oldPath = normalizePath(body.oldPath);
  const newPath = normalizePath(body.newPath);
  const statusCode = body.statusCode === 301 ? 301 : body.statusCode === 302 ? 302 : null;

  if (!oldPath || !newPath) return fail("Enter valid local paths beginning with /.");
  if (!statusCode) return fail("Redirect type must be 301 or 302.");
  if (oldPath.split("?")[0] === newPath.split("?")[0]) {
    return fail("Old URL and new URL cannot be the same.");
  }

  try {
    const collection = adminDb.collection(COLLECTION);
    const doc = collection.doc(body.id);

    if (!(await doc.get()).exists) return fail("Redirect not found.", 404);

    const duplicate = await collection.where("oldPath", "==", oldPath).limit(2).get();

    if (duplicate.docs.some((item) => item.id !== body.id)) {
      return fail("This old URL already has a redirect.");
    }

    await doc.update({
      oldPath,
      newPath,
      statusCode,
      active: body.active === true,
      updatedAt: FieldValue.serverTimestamp(),
    });

    return NextResponse.json({
      redirect: { id: body.id, oldPath, newPath, statusCode, active: body.active === true },
    });
  } catch (error) {
    console.error("PUT URL redirect failed:", error);
    return fail("Could not update redirect.", 500);
  }
}

export async function DELETE(request: NextRequest) {
  if (!(await authorized())) return fail("Unauthorized access.", 401);

  let body: { id?: unknown };

  try {
    body = await request.json() as { id?: unknown };
  } catch {
    return fail("Invalid request body.");
  }

  if (typeof body.id !== "string" || !body.id.trim()) {
    return fail("Redirect ID is required.");
  }

  try {
    const doc = adminDb.collection(COLLECTION).doc(body.id);
    if (!(await doc.get()).exists) return fail("Redirect not found.", 404);

    await doc.delete();
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE URL redirect failed:", error);
    return fail("Could not delete redirect.", 500);
  }
}
