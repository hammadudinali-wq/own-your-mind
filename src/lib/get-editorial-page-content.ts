import { adminDb } from "@/lib/firebase-admin";
import {
  DEFAULT_EDITORIAL_PAGES,
  normalizeEditorialPageContent,
  type EditorialPageSlug,
} from "@/lib/editorial-page-content";

export async function getEditorialPageContent(slug: EditorialPageSlug) {
  try {
    const snapshot = await adminDb
      .collection("websitePages")
      .doc(slug)
      .get();

    if (!snapshot.exists) {
      return DEFAULT_EDITORIAL_PAGES[slug];
    }

    return normalizeEditorialPageContent(
      snapshot.data()?.content,
      slug,
    );
  } catch (error) {
    console.error(`Could not load editorial page "${slug}":`, error);
    return DEFAULT_EDITORIAL_PAGES[slug];
  }
}
