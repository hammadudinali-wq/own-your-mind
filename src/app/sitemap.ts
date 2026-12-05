import { getSiteSettings } from "@/lib/settings";
import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { adminDb } from "@/lib/firebase-admin";
import { getPublishedPosts } from "@/lib/public-posts";
import { getPublishedQuizzes } from "@/lib/public-quizzes";
import { getPublishedPodcasts } from "@/lib/podcasts";
import { getPublishedWebinars } from "@/lib/webinars";
import { getPublishedFreebies } from "@/lib/public-freebies";
import { getPublishedPersonalStories } from "@/lib/personal-stories";

function validDate(value: unknown): Date | undefined {
  if (!value) return undefined;

  const date = new Date(value as string | number | Date);

  return Number.isNaN(date.getTime()) ? undefined : date;
}

function normalizeCategory(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function makeAuthorSlug(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

async function safeLoad<T>(
  label: string,
  loader: () => Promise<T>,
  fallback: T
): Promise<T> {
  try {
    return await loader();
  } catch (error) {
    console.error(`Sitemap: could not load ${label}:`, error);
    return fallback;
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();

  const siteSettings = await getSiteSettings();
  const baseUrl = siteSettings.canonicalBaseUrl;

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: baseUrl, priority: 1 },
    { url: `${baseUrl}/about`, priority: 0.7 },
    { url: `${baseUrl}/blogs`, priority: 0.9 },
    { url: `${baseUrl}/contact`, priority: 0.5 },
    { url: `${baseUrl}/freebies`, priority: 0.8 },
    { url: `${baseUrl}/personal-stories`, priority: 0.7 },
    { url: `${baseUrl}/privacy-policy`, priority: 0.3 },
    { url: `${baseUrl}/quizzes`, priority: 0.8 },
  ];

  const [
    posts,
    quizzes,
    podcasts,
    webinars,
    freebies,
    stories,
    authorsSnapshot,
  ] = await Promise.all([
    safeLoad("published posts", getPublishedPosts, []),
    safeLoad("published quizzes", getPublishedQuizzes, []),
    safeLoad("published podcasts", () => getPublishedPodcasts(10000), []),
    safeLoad("published webinars", () => getPublishedWebinars(10000), []),
    safeLoad("published freebies", getPublishedFreebies, []),
    safeLoad("approved personal stories", () => getPublishedPersonalStories(10000), []),
    safeLoad("authors", () => adminDb.collection("authors").get(), null),
  ]);

  const entries: MetadataRoute.Sitemap = [...staticRoutes];

  // Published blog articles
  for (const post of posts) {
    if (!post.slug?.trim()) continue;

    entries.push({
      url: `${baseUrl}/post/${encodeURIComponent(post.slug.trim())}`,
      ...(validDate(post.publishedAt)
        ? { lastModified: validDate(post.publishedAt) }
        : {}),
      priority: 0.8,
    });
  }

  // Only category pages supported by the public category route
  const validCategories = ["anxiety", "symptoms", "treatments", "therapy"];

  for (const categorySlug of validCategories) {
    const hasPublishedPosts = posts.some((post) => {
      return (
        normalizeCategory(post.categorySlug || "") === categorySlug ||
        normalizeCategory(post.category || "") === categorySlug
      );
    });

    if (hasPublishedPosts) {
      entries.push({
        url: `${baseUrl}/categories/${categorySlug}`,
        priority: 0.6,
      });
    }
  }

  // Authors with at least one published article
  if (authorsSnapshot) {
    for (const authorDoc of authorsSnapshot.docs) {
      const data = authorDoc.data();
      const authorId = authorDoc.id;
      const name = String(data.name || "").trim();

      if (!name) continue;

      const savedSlug = String(data.slug || "").trim();
      const authorSlug = savedSlug || authorId;

      const hasPublishedArticles = posts.some((post) => {
        const linkedAuthor = post.author;

        return (
          String(post.authorId || "").trim() === authorId ||
          String(linkedAuthor?.id || "").trim() === authorId ||
          Boolean(
            savedSlug &&
            String(linkedAuthor?.slug || "").trim() === savedSlug
          ) ||
          String(linkedAuthor?.name || "").trim().toLowerCase() ===
            name.toLowerCase()
        );
      });

      if (hasPublishedArticles && authorSlug) {
        entries.push({
          url: `${baseUrl}/authors/${encodeURIComponent(authorSlug)}`,
          priority: 0.5,
        });
      }
    }
  }

  // Published quizzes that can actually be opened
  for (const quiz of quizzes) {
    if (
      !quiz.slug?.trim() ||
      !quiz.title?.trim() ||
      quiz.questions.length === 0 ||
      quiz.results.length === 0
    ) {
      continue;
    }

    entries.push({
      url: `${baseUrl}/quizzes/${encodeURIComponent(quiz.slug.trim())}`,
      priority: 0.7,
    });
  }

  // Published podcast episodes
  for (const podcast of podcasts) {
    if (!podcast.slug?.trim() || !podcast.title?.trim()) continue;

    const releaseDate = validDate(podcast.releaseDate);

    entries.push({
      url: `${baseUrl}/podcasts/${encodeURIComponent(podcast.slug.trim())}`,
      ...(releaseDate ? { lastModified: releaseDate } : {}),
      priority: 0.7,
    });
  }

  // Published webinars
  for (const webinar of webinars) {
    if (!webinar.slug?.trim() || !webinar.title?.trim()) continue;

    const webinarDate = validDate(webinar.webinarDate);

    entries.push({
      url: `${baseUrl}/webinars/${encodeURIComponent(webinar.slug.trim())}`,
      ...(webinarDate ? { lastModified: webinarDate } : {}),
      priority: 0.7,
    });
  }

  // Freebies currently have a public listing page, not individual detail routes
  for (const freebie of freebies) {
    if (!freebie.title?.trim() || !freebie.slug?.trim() || !freebie.fileUrl?.trim()) {
      continue;
    }
  }

  // Only approved stories with valid public slugs
  for (const story of stories) {
    if (
      story.status !== "approved" ||
      !story.slug?.trim() ||
      !story.title?.trim()
    ) {
      continue;
    }

    const publishedDate = validDate(story.publishedAt);

    entries.push({
      url: `${baseUrl}/personal-stories/${encodeURIComponent(story.slug.trim())}`,
      ...(publishedDate ? { lastModified: publishedDate } : {}),
      priority: 0.6,
    });
  }

  // Remove duplicate URLs
  const uniqueEntries = new Map<string, MetadataRoute.Sitemap[number]>();

  for (const entry of entries) {
    uniqueEntries.set(entry.url, entry);
  }

  return Array.from(uniqueEntries.values());
}

