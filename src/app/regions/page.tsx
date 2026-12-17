import Link from "next/link";
import type { Metadata } from "next";
import SiteHeader from "@/components/site/SiteHeader";
import { getPublishedPosts } from "@/lib/public-posts";

export const metadata: Metadata = {
  title: "Explore Articles by Region",
  description: "Browse published articles by region.",
  robots: { index: false, follow: false },
};

function slugify(value: string) {
  return value.toLowerCase().trim().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export default async function RegionsPage() {
  const posts = await getPublishedPosts();
  const regions = Array.from(new Set(posts.flatMap((post) => post.regions ?? []))).sort((a, b) => a.localeCompare(b));

  return (
    <main className="min-h-screen bg-[#f7f5ef] text-[#22312c]">
      <SiteHeader active="blogs" />
      <section className="bg-[#1f3d34] px-5 py-16 text-center text-white">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#e8b88a]">Explore by Region</p>
        <h1 className="mt-4 font-serif text-4xl font-semibold sm:text-5xl">Articles Around the World</h1>
        <p className="mx-auto mt-4 max-w-xl text-white/75">Discover articles connected to different regions.</p>
      </section>
      <section className="mx-auto max-w-6xl px-5 py-14">
        {regions.length ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {regions.map((region) => {
              const count = posts.filter((post) => (post.regions ?? []).includes(region)).length;
              return (
                <Link key={region} href={`/regions/${encodeURIComponent(slugify(region))}`} className="rounded-2xl border border-[#dfe7e1] bg-white p-6 transition hover:-translate-y-1 hover:shadow-lg">
                  <h2 className="font-serif text-xl font-bold text-[#1f3d34]">{region}</h2>
                  <p className="mt-2 text-sm text-[#64756c]">{count} published {count === 1 ? "article" : "articles"}</p>
                  <span className="mt-4 inline-block text-sm font-bold text-[#3f6b5a]">Explore region →</span>
                </Link>
              );
            })}
          </div>
        ) : (
          <p className="py-16 text-center text-[#64756c]">No published articles have Regions assigned yet.</p>
        )}
      </section>
    </main>
  );
}