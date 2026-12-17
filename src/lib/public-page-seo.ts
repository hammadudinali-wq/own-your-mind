import { connection } from "next/server";
import { adminDb } from "@/lib/firebase-admin";
import {
  DEFAULT_EDITORIAL_PAGES,
  normalizeEditorialPageContent,
  type EditorialPageSlug,
} from "@/lib/editorial-page-content";

export async function getPublicPageSeo(slug: EditorialPageSlug) {
  await connection();
  const fallback = DEFAULT_EDITORIAL_PAGES[slug];

  try {
    const snapshot = await adminDb.collection("websitePages").doc(slug).get();
    const content = normalizeEditorialPageContent(
      snapshot.exists ? snapshot.data()?.content : undefined,
      slug,
    );

    let canonical = fallback.canonicalUrl;
    try {
      const parsed = new URL(content.canonicalUrl);
      if (parsed.protocol === "https:" && parsed.hostname === "ownyourminds.com") {
        canonical = parsed.toString();
      }
    } catch {
      canonical = fallback.canonicalUrl;
    }

    return {
      title: content.seoTitle.trim() || fallback.seoTitle,
      description: content.metaDescription.trim() || fallback.metaDescription,
      canonical,
    };
  } catch (error) {
    console.error("Could not load public page SEO:", slug, error);
    return {
      title: fallback.seoTitle,
      description: fallback.metaDescription,
      canonical: fallback.canonicalUrl,
    };
  }
}