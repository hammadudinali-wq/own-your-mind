import type { Metadata } from "next";
import Link from "next/link";
import SiteHeader from "@/components/site/SiteHeader";
import BlogsExplorer from "@/components/site/BlogsExplorer";
import type { BlogListItem } from "@/components/site/BlogsExplorer";
import { formatDate, getPublishedPosts } from "@/lib/public-posts";
import { notFound } from "next/navigation";

function slugify(value: string) {
  return value.toLowerCase().trim().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export const instant = false;

export const metadata: Metadata = {
  title: "Articles by Region",
  description: "Explore published articles by region.",
  robots: { index: false, follow: false },
};

export default async function RegionDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const posts = await getPublishedPosts();
  const matching = posts.filter((post) => (post.regions ?? []).some((region) => slugify(region) === slug));

  if (!matching.length) notFound();

  const regionName = matching.flatMap((post) => post.regions ?? []).find((region) => slugify(region) === slug) ?? slug;

  const items: BlogListItem[] = matching.map((post) => ({
    id: post.id,
    title: post.title,
    slug: post.slug,
    excerpt: post.excerpt,
    category: post.category,
    regions: post.regions,
    dateLabel: formatDate(post.publishedAt),
    imageUrl: post.featuredImage?.url ?? "",
    imageAlt: post.featuredImage?.altText ?? "",
  }));

  return (
    <main className="min-h-screen bg-[#f7f5ef] text-[#22312c]">
      <SiteHeader active="blogs" />
      <div className="mx-auto max-w-6xl px-5 pt-8">
        <Link href="/regions" className="text-sm font-semibold text-[#3f6b5a] hover:underline">← All Regions</Link>
      </div>
      <BlogsExplorer posts={items} pageTitle={`Articles in ${regionName}`} breadcrumbLabel={regionName} pageDescription={`Explore published articles connected to ${regionName}.`} />
    </main>
  );
}