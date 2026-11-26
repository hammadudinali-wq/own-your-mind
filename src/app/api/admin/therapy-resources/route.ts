
import { NextRequest, NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { adminDb } from "@/lib/firebase-admin";
import { requireAdminSession } from "@/lib/admin-session";

const COLLECTION = "therapyResources";
const POSTS_COLLECTION = "posts";

function errorResponse(message: string, status = 400) {
  return NextResponse.json({ success: false, message }, { status });
}

async function authorize() {
  const admin = await requireAdminSession();
  return admin;
}

export async function GET() {
  try {
    const admin = await authorize();

    if (!admin) {
      return errorResponse("Unauthorized", 401);
    }

    const snapshot = await adminDb.collection(COLLECTION).get();

    const resources = await Promise.all(
      snapshot.docs.map(async (resourceDoc) => {
        const resource = resourceDoc.data();
        const postId = String(resource.postId || "");

        if (!postId) return null;

        const postDoc = await adminDb
          .collection(POSTS_COLLECTION)
          .doc(postId)
          .get();

        if (!postDoc.exists) return null;

        const post = postDoc.data();

        return {
          id: resourceDoc.id,
          postId,
          tag: String(resource.tag || "Guide"),
          order: Number(resource.order || 0),
          isActive: resource.isActive !== false,
          title: String(post?.title || ""),
          slug: String(post?.slug || ""),
          excerpt: String(post?.excerpt || ""),
          status: String(post?.status || "draft"),
          featuredImage: post?.featuredImage || null,
        };
      })
    );

    return NextResponse.json({
      success: true,
      resources: resources
        .filter(Boolean)
        .sort((a, b) => a!.order - b!.order),
    });
  } catch (error) {
    console.error("Therapy resources GET error:", error);
    return errorResponse("Unable to load therapy resources.", 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    const admin = await authorize();

    if (!admin) {
      return errorResponse("Unauthorized", 401);
    }

    const body = await request.json();
    const postId = String(body.postId || "").trim();
    const tag = String(body.tag || "Guide").trim();

    if (!postId) {
      return errorResponse("Please select a blog post.");
    }

    if (!tag || tag.length > 40) {
      return errorResponse("Please enter a valid category.");
    }

    const postRef = adminDb.collection(POSTS_COLLECTION).doc(postId);
    const postDoc = await postRef.get();

    if (!postDoc.exists) {
      return errorResponse("Selected blog post was not found.", 404);
    }

    const post = postDoc.data();

    if (post?.status !== "published") {
      return errorResponse("Only published posts can be added.");
    }

    const resourceRef = adminDb.collection(COLLECTION).doc(postId);
    const existing = await resourceRef.get();

    if (existing.exists) {
      return errorResponse("This post is already in Therapy Resources.");
    }

    const currentResources = await adminDb
      .collection(COLLECTION)
      .get();

    await resourceRef.set({
      postId,
      tag,
      order: currentResources.size,
      isActive: true,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    });

    return NextResponse.json({
      success: true,
      message: "Post added to Therapy Resources.",
    });
  } catch (error) {
    console.error("Therapy resources POST error:", error);
    return errorResponse("Unable to add this resource.", 500);
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const admin = await authorize();

    if (!admin) {
      return errorResponse("Unauthorized", 401);
    }

    const body = await request.json();
    const postId = String(body.postId || "").trim();

    if (!postId) {
      return errorResponse("Post ID is required.");
    }

    const resourceRef = adminDb.collection(COLLECTION).doc(postId);
    const resourceDoc = await resourceRef.get();

    if (!resourceDoc.exists) {
      return errorResponse("Resource not found.", 404);
    }

    const updates: Record<string, unknown> = {
      updatedAt: FieldValue.serverTimestamp(),
    };

    if (typeof body.isActive === "boolean") {
      updates.isActive = body.isActive;
    }

    if (typeof body.tag === "string") {
      const tag = body.tag.trim();

      if (!tag || tag.length > 40) {
        return errorResponse("Please enter a valid category.");
      }

      updates.tag = tag;
    }

    if (typeof body.order === "number" && Number.isFinite(body.order)) {
      updates.order = body.order;
    }

    await resourceRef.update(updates);

    return NextResponse.json({
      success: true,
      message: "Resource updated.",
    });
  } catch (error) {
    console.error("Therapy resources PATCH error:", error);
    return errorResponse("Unable to update this resource.", 500);
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const admin = await authorize();

    if (!admin) {
      return errorResponse("Unauthorized", 401);
    }

    const { searchParams } = new URL(request.url);
    const postId = searchParams.get("postId")?.trim();

    if (!postId) {
      return errorResponse("Post ID is required.");
    }

    const resourceRef = adminDb.collection(COLLECTION).doc(postId);
    const resourceDoc = await resourceRef.get();

    if (!resourceDoc.exists) {
      return errorResponse("Resource not found.", 404);
    }

    // Only remove the resource selection, never the original blog post.
    await resourceRef.delete();

    return NextResponse.json({
      success: true,
      message: "Resource removed. Original blog post is safe.",
    });
  } catch (error) {
    console.error("Therapy resources DELETE error:", error);
    return errorResponse("Unable to remove this resource.", 500);
  }
}
