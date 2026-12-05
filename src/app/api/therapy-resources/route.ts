import { NextResponse } from "next/server";
import { adminDb } from "@/lib/firebase-admin";

export async function GET() {
  try {
    const snapshot = await adminDb.collection("therapyResources").get();
    const resources = (await Promise.all(snapshot.docs.map(async (resourceDoc) => {
      const resource = resourceDoc.data();
      if (resource.isActive === false || !resource.postId) return null;
      const postDoc = await adminDb.collection("posts").doc(String(resource.postId)).get();
      if (!postDoc.exists) return null;
      const post = postDoc.data()!;
      if (post.status !== "published" || !post.slug) return null;
      return {
        id: postDoc.id, title: post.title || "", slug: post.slug,
        excerpt: post.excerpt || "", tag: resource.tag || "Guide",
        order: Number(resource.order || 0), featuredImage: post.featuredImage || null,
      };
    }))).filter(Boolean);
    resources.sort((a, b) => (a?.order ?? 0) - (b?.order ?? 0));
    return NextResponse.json({ success: true, resources });
  } catch (error) {
    console.error("Public therapy resources error:", error);
    return NextResponse.json({ success: false, message: "Unable to load resources." }, { status: 500 });
  }
}
