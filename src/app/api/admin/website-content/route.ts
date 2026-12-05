import { NextResponse } from "next/server";
import { adminDb } from "@/lib/firebase-admin";
import { requireAdminSession } from "@/lib/admin-session";

async function isAdmin() {
  try {
    return (await requireAdminSession()) !== null;
  } catch {
    return false;
  }
}

export async function GET() {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const snapshot = await adminDb.collection("settings").doc("websiteContent").get();
    const headings = snapshot.exists ? snapshot.data()?.headings ?? [] : [];
    return NextResponse.json({ headings });
  } catch {
    return NextResponse.json({ error: "Unable to load headings." }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    if (!Array.isArray(body?.headings) || body.headings.length > 300) {
      return NextResponse.json({ error: "Invalid headings data." }, { status: 400 });
    }

    const headings = body.headings.map((item: unknown) => {
      if (!item || typeof item !== "object") throw new Error("Invalid heading");
      const value = item as Record<string, unknown>;

      if (
        typeof value.id !== "string" ||
        typeof value.page !== "string" ||
        typeof value.section !== "string" ||
        typeof value.text !== "string"
      ) throw new Error("Invalid heading fields");

      return {
        id: value.id.slice(0, 160),
        page: value.page.slice(0, 80),
        section: value.section.slice(0, 120),
        text: value.text.trim().slice(0, 200)
      };
    });

    await adminDb.collection("settings").doc("websiteContent").set({
      headings,
      updatedAt: new Date().toISOString()
    }, { merge: true });

    return NextResponse.json({ success: true, count: headings.length });
  } catch {
    return NextResponse.json({ error: "Unable to save headings. Please check the submitted data." }, { status: 400 });
  }
}
