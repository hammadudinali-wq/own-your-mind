import { NextRequest, NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { adminDb } from "@/lib/firebase-admin";
import { requireAdminSession } from "@/lib/admin-session";

export async function POST(request: NextRequest) {
  const admin = await requireAdminSession();

  if (!admin) {
    return NextResponse.json(
      { error: "Unauthorized access." },
      { status: 401 }
    );
  }

  try {
    const body: unknown = await request.json();

    if (
      !body ||
      typeof body !== "object" ||
      !("newEmail" in body) ||
      typeof body.newEmail !== "string"
    ) {
      return NextResponse.json(
        { error: "A valid new email is required." },
        { status: 400 }
      );
    }

    const newEmail = body.newEmail.trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newEmail)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    if (newEmail === (admin.email ?? "").toLowerCase()) {
      return NextResponse.json(
        { error: "The new email must be different from the current email." },
        { status: 400 }
      );
    }

    await adminDb.collection("settings").doc("site").set(
      {
        pendingAdminEmailSyncUid: admin.uid,
        pendingAdminEmailSyncTarget: newEmail,
        pendingAdminEmailSyncAt: FieldValue.serverTimestamp(),
      },
      { merge: true }
    );

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Email sync preparation failed:", error);

    return NextResponse.json(
      { error: "Could not prepare email synchronization." },
      { status: 500 }
    );
  }
}