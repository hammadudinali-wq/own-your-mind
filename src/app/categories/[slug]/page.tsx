export const instant = false;

import type { CSSProperties } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import SiteHeader from "@/components/site/SiteHeader";
import BlogsExplorer from "@/components/site/BlogsExplorer";
import type { BlogListItem } from "@/components/site/BlogsExplorer";
import { formatDate, getPublishedPosts } from "@/lib/public-posts";
import { CANONICAL_BASE_URL } from "@/lib/site-url";

const THEME = {
  "--bg": "#f7f5ef",
  "--soft": "#eaf2ec",
  "--sage": "#6f9a86",
  "--sage-dark": "#3f6b5a",
  "--forest": "#1f3d34",
  "--coffee": "#b9825a",
  "--gold": "#e8b88a",
  "--ink": "#22312c",
  "--muted": "#5d6d66",
  "--line": "#dfe7e1",
} as CSSProperties;

const CATEGORY_PAGES = {
  anxiety: {
    name: "Anxiety",
      headingId: "anxiety-main-heading-1796131759907",
    title: "Anxiety Support & Insights",
    description:
      "Explore helpful articles about anxiety, its causes, symptoms, coping strategies and ways to find support.",
  },
  symptoms: {
    name: "Symptoms",
      headingId: "category-symptoms-title",
    title: "Understand Mental Health Symptoms",
    description:
      "Learn about common mental health symptoms and explore helpful information to better understand them.",
  },
  treatments: {
    name: "Treatments",
      headingId: "category-treatments-title",
    title: "Mental Health Treatments & Support",
    description:
      "Explore information about mental health treatments, approaches to care and available support.",
  },
  therapy: {
    name: "Therapy",
      headingId: "category-therapy-title",
    title: "Therapy Resources & Guidance",
    description:
      "Discover articles about therapy, counseling approaches and ways to understand available support.",
  },
} as const;

function normalizeCategory(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const category = CATEGORY_PAGES[slug as keyof typeof CATEGORY_PAGES];

  if (!category) {
    return {
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  const canonical = `${CANONICAL_BASE_URL}/categories/${encodeURIComponent(slug)}`;

  return {
    title: category.title,
    description: category.description,
    alternates: {
      canonical,
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
      },
    },
    openGraph: {
      title: category.title,
      description: category.description,
      url: canonical,
      type: "website",
    },
  };
}
export default async function PublicCategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await connection();

  const { slug } = await params;
  const category = CATEGORY_PAGES[slug as keyof typeof CATEGORY_PAGES];

  if (!category) notFound();

  let items: BlogListItem[] = [];
  let loadFailed = false;

  try {
    const posts = await getPublishedPosts();

    items = posts
      .filter((post) => {
        const postCategorySlug = normalizeCategory(post.categorySlug || "");
        const postCategoryName = normalizeCategory(post.category || "");

        return (
          postCategorySlug === slug ||
          postCategoryName === slug
        );
      })
      .map((post) => ({
        id: post.id,
        title: post.title,
        slug: post.slug,
        excerpt: post.excerpt,
        category: post.category,
        dateLabel: formatDate(post.publishedAt),
        imageUrl: post.featuredImage?.url ?? "",
        imageAlt: post.featuredImage?.altText ?? "",
      }));
  } catch (error) {
    console.error(`Could not load ${category.name} posts:`, error);
    loadFailed = true;
  }

  return (
    <div
      style={THEME}
      className="min-h-screen bg-[var(--bg)] text-[var(--ink)]"
    >
      <SiteHeader active="blogs" />
      <BlogsExplorer
        posts={items}
        loadFailed={loadFailed}
        pageTitle={category.title}
          pageHeadingId={category.headingId}
        pageDescription={category.description}
        breadcrumbLabel={category.name}
        imageFit={slug === "anxiety" ? "contain" : "cover"}
      />
    </div>
  );
}





