import { NextRequest, NextResponse } from "next/server";
import { adminDb } from "@/lib/firebase-admin";
import { requireAdminSession } from "@/lib/admin-session";

function errorResponse(message: string, status = 400) {
  return NextResponse.json({ success: false, message }, { status });
}
export async function GET() {
  try {
    const admin = await requireAdminSession();
    if (!admin) return errorResponse("Unauthorized", 401);
    const snapshot = await adminDb.collection("therapyResources").get();
    const resources = (await Promise.all(snapshot.docs.map(async (resourceDoc) => {
      const resource = resourceDoc.data();
      const postId = String(resource.postId || "");
      if (!postId) return null;
      const postDoc = await adminDb.collection("posts").doc(postId).get();
      if (!postDoc.exists) return null;
      const post = postDoc.data()!;
      return {
        id: resourceDoc.id, postId, tag: resource.tag || "Guide",
        order: Number(resource.order || 0), isActive: resource.isActive !== false,
        title: post.title || "", slug: post.slug || "", excerpt: post.excerpt || "",
        status: post.status || "draft", featuredImage: post.featuredImage || null,
      };
    }))).filter(Boolean);
    resources.sort((a, b) => (a?.order ?? 0) - (b?.order ?? 0));
    return NextResponse.json({ success: true, resources });
  } catch (error) {
    console.error("Therapy resources GET error:", error);
    return errorResponse("Unable to load therapy resources.", 500);
  }
}
export async function POST(request: NextRequest) {
  try {
    const admin = await requireAdminSession();
    if (!admin) return errorResponse("Unauthorized", 401);
    const body = await request.json();
    const postId = String(body.postId || "").trim();
    const tag = String(body.tag || "Guide").trim();
    if (!postId) return errorResponse("Please select a valid blog post.");
    if (!tag || tag.length > 40) return errorResponse("Please enter a valid category.");
    const postDoc = await adminDb.collection("posts").doc(postId).get();
    if (!postDoc.exists) return errorResponse("Selected blog post was not found.", 404);
    if (postDoc.data()?.status !== "published") return errorResponse("Only published posts can be added.");
    const existing = await adminDb.collection("therapyResources").where("postId", "==", postId).limit(1).get();
    if (!existing.empty) return errorResponse("This post is already in Therapy Resources.");
    const count = await adminDb.collection("therapyResources").get();
    await adminDb.collection("therapyResources").add({
      postId, tag, order: count.size, isActive: true, createdAt: new Date(), updatedAt: new Date(),
    });
    return NextResponse.json({ success: true, message: "Post added to Therapy Resources." });
  } catch (error) {
    console.error("Therapy resources POST error:", error);
    return errorResponse("Unable to add this resource.", 500);
  }
}
export async function PATCH(request: NextRequest) {
  try {
    const admin = await requireAdminSession();
    if (!admin) return errorResponse("Unauthorized", 401);
    const body = await request.json();
    const postId = String(body.postId || "").trim();
    if (!postId) return errorResponse("A valid post ID is required.");
    const updates: Record<string, unknown> = { updatedAt: new Date() };
    if (typeof body.isActive === "boolean") updates.isActive = body.isActive;
    if (typeof body.tag === "string") {
      const tag = body.tag.trim();
      if (!tag || tag.length > 40) return errorResponse("Please enter a valid category.");
      updates.tag = tag;
    }
    if (typeof body.order === "number" && Number.isFinite(body.order)) updates.order = body.order;
    const snapshot = await adminDb.collection("therapyResources").where("postId", "==", postId).limit(1).get();
    if (snapshot.empty) return errorResponse("Resource not found.", 404);
    await snapshot.docs[0].ref.update(updates);
    return NextResponse.json({ success: true, message: "Resource updated." });
  } catch (error) {
    console.error("Therapy resources PATCH error:", error);
    return errorResponse("Unable to update this resource.", 500);
  }
}
export async function DELETE(request: NextRequest) {
  try {
    const admin = await requireAdminSession();
    if (!admin) return errorResponse("Unauthorized", 401);
    const postId = new URL(request.url).searchParams.get("postId")?.trim();
    if (!postId) return errorResponse("A valid post ID is required.");
    const snapshot = await adminDb.collection("therapyResources").where("postId", "==", postId).limit(1).get();
    if (snapshot.empty) return errorResponse("Resource not found.", 404);
    await snapshot.docs[0].ref.delete();
    return NextResponse.json({ success: true, message: "Resource removed. Original blog post is safe." });
  } catch (error) {
    console.error("Therapy resources DELETE error:", error);
    return errorResponse("Unable to remove this resource.", 500);
  }
}
