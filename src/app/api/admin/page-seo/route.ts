import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { FieldValue } from "firebase-admin/firestore";
import { adminDb } from "@/lib/firebase-admin";
import { requireAdminSession } from "@/lib/admin-session";

type PageSeo = {
  title: string;
  description: string;
  canonicalUrl: string;
};

const ALLOWED_PAGE_PATHS = [
  "/",
  "/about",
  "/contact",
  "/write-for-us-mental-health",
  "/privacy-policy",
  "/categories/anxiety",
  "/categories/symptoms",
  "/categories/treatments",
  "/categories/therapy",
];
function unauthorized() {
  return NextResponse.json({ error: "Unauthorized access." }, { status: 401 });
}

function clean(value: unknown, max: number) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export async function GET() {
  const admin = await requireAdminSession();
  if (!admin) return unauthorized();

  try {
    const snapshot = await adminDb.collection("settings").doc("site").get();
    const data = snapshot.data()?.pageSeo;
    return NextResponse.json({
      pageSeo: data && typeof data === "object" ? data : {},
    });
  } catch (error) {
    console.error("GET page SEO failed:", error);
    return NextResponse.json({ error: "Could not load page SEO." }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  const admin = await requireAdminSession();
  if (!admin) return unauthorized();

  let body: Record<string, unknown>;
  try {
    const value: unknown = await request.json();
    if (!value || typeof value !== "object" || Array.isArray(value)) {
      return NextResponse.json({ error: "Invalid request." }, { status: 400 });
    }
    body = value as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }

  const path = clean(body.path, 500);
  if (!ALLOWED_PAGE_PATHS.includes(path) || !path.startsWith("/") || path.startsWith("//") || path.startsWith("/admin") || path.startsWith("/api") || path.includes("?") || path.includes("#")) {
    return NextResponse.json({ error: "Enter a valid public page path." }, { status: 400 });
  }

  const seo: PageSeo = {
    title: clean(body.title, 70),
    description: clean(body.description, 160),
    canonicalUrl: clean(body.canonicalUrl, 500),
  };

  try {
    const canonical = new URL(seo.canonicalUrl);
    if (
      canonical.protocol !== "https:" ||
      canonical.hostname !== "ownyourminds.com" ||
      canonical.username ||
      canonical.password ||
      canonical.search ||
      canonical.hash
    ) {
      return NextResponse.json({
        error: "Canonical URL must be an HTTPS URL on ownyourminds.com without query or hash.",
      }, { status: 400 });
    }
    seo.canonicalUrl = canonical.toString();
  } catch {
    return NextResponse.json({ error: "Enter a valid canonical URL." }, { status: 400 });
  }

  try {
    await adminDb.collection("settings").doc("site").set({
      pageSeo: { [path]: seo },
      updatedAt: FieldValue.serverTimestamp(),
      updatedBy: admin.uid,
    }, { merge: true });

    revalidateTag("site-settings", "max");
    return NextResponse.json({ seo });
  } catch (error) {
    console.error("PUT page SEO failed:", error);
    return NextResponse.json({ error: "Could not save page SEO." }, { status: 500 });
  }
}