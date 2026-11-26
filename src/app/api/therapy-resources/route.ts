import { NextResponse } from "next/server";
import { adminDb } from "@/lib/firebase-admin";



export async function GET() {
  try {
    const snapshot = await adminDb
      .collection("therapyResources")
      .where("isActive", "==", true)
      .get();

    const resources = await Promise.all(
      snapshot.docs.map(async (resourceDoc) => {
        const resource = resourceDoc.data();
        const postId = String(resource.postId || "");

        if (!postId) return null;

        const postDoc = await adminDb
          .collection("posts")
          .doc(postId)
          .get();

        if (!postDoc.exists) return null;

        const post = postDoc.data();

        if (post?.status !== "published" || !post?.slug) {
          return null;
        }

        return {
          id: postId,
          title: String(post.title || ""),
          slug: String(post.slug || ""),
          excerpt: String(post.excerpt || ""),
          tag: String(resource.tag || "Guide"),
          order: Number(resource.order || 0),
          featuredImage: post.featuredImage || null,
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
    console.error("Public therapy resources error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to load resources." },
      { status: 500 }
    );
  }
}

