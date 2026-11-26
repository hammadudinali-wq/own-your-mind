import { Suspense } from "react";
import type { CSSProperties } from "react";
import { connection } from "next/server";
import SiteHeader from "@/components/site/SiteHeader";
import SiteFooter from "@/components/site/SiteFooter";
import BlogsExplorer from "@/components/site/BlogsExplorer";
import type { BlogListItem } from "@/components/site/BlogsExplorer";
import { formatDate, getPublishedPosts } from "@/lib/public-posts";

/* ---------- COLOR THEME ---------- */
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

/* ---------- DATA (Firestore se, sirf published posts) ---------- */
async function BlogsContent() {
  await connection();

  let items: BlogListItem[] = [];
  let loadFailed = false;

  try {
    const posts = await getPublishedPosts();

    items = posts.map((p) => ({
      id: p.id,
      title: p.title,
      slug: p.slug,
      excerpt: p.excerpt,
      category: p.category,
      dateLabel: formatDate(p.publishedAt),
      imageUrl: p.featuredImage?.url ?? "",
      imageAlt: p.featuredImage?.altText ?? "",
    }));
  } catch (error) {
    console.error("Could not load published posts:", error);
    loadFailed = true;
  }

  return <BlogsExplorer posts={items} loadFailed={loadFailed} />;
}

function ListSkeleton() {
  return (
    <div className="mx-auto max-w-[1240px] px-4 py-24">
      <div className="mx-auto h-12 w-2/3 animate-pulse rounded-2xl bg-[#e3ebe5]" />
      <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map((n) => (
          <div key={n} className="aspect-[4/3] animate-pulse rounded-[28px] bg-[#e3ebe5]" />
        ))}
      </div>
    </div>
  );
}

/* ---------- PAGE ---------- */
export default function BlogsPage() {
  return (
    <div style={THEME} className="min-h-screen bg-[var(--bg)] text-[var(--ink)]">
      <SiteHeader active="blogs" />
      <Suspense fallback={<ListSkeleton />}>
        <BlogsContent />
      </Suspense>
      <SiteFooter />
    </div>
  );
}