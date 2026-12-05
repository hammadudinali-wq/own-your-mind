"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import SiteHeader from "@/components/site/SiteHeader";
import WebsiteHeading from "@/components/site/WebsiteHeading";

type Resource = {
  id: string;
  title: string;
  slug: string;
  excerpt?: string;
  tag?: string;
  featuredImage?: { url?: string; altText?: string } | null;
};

export default function TherapyResourcesPage() {
  const [resources, setResources] = useState<Resource[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const response = await fetch("/api/therapy-resources", { cache: "no-store" });
        if (!response.ok) throw new Error("Request failed");
        const result = await response.json();
        if (!result.success || !Array.isArray(result.resources)) throw new Error("Invalid response");
        if (active) setResources(result.resources);
      } catch (error) {
        console.error("Therapy resources:", error);
        if (active) setFailed(true);
      } finally {
        if (active) setLoading(false);
      }
    }

    void load();
    return () => { active = false; };
  }, []);

  return (
    <div className="min-h-screen bg-[#f7f5ef] text-[#22312c]">
      <SiteHeader active="blogs" />
      <main>
        <section className="bg-gradient-to-br from-[#16322a] via-[#3f6b5a] to-[#6f9a86] px-4 py-16 text-center text-white">
          <Link href="/" className="text-sm font-semibold text-white/80 hover:text-white">Home / Therapy Resources</Link>
          <WebsiteHeading id="therapy-resources-page-title" fallback="Therapy Resources" as="h1" className="mt-7 font-serif text-[42px] font-bold leading-tight md:text-[60px]" />
          <p className="mx-auto mt-5 max-w-[650px] text-base leading-relaxed text-white/80">
            Helpful guides and published resources about therapy, counseling and wellbeing.
          </p>
        </section>

        <section className="mx-auto max-w-[1240px] px-4 py-12">
          <p className="mb-8 text-sm text-[#5d6d66]">
            {loading ? "Loading resources..." : `${resources.length} published resources`}
          </p>

          {loading ? (
            <p className="rounded-3xl bg-white p-12 text-center text-[#5d6d66]">Loading therapy resources...</p>
          ) : failed ? (
            <p className="rounded-3xl bg-white p-12 text-center text-[#5d6d66]">Resources could not be loaded. Please refresh.</p>
          ) : resources.length === 0 ? (
            <p className="rounded-3xl bg-white p-12 text-center text-[#5d6d66]">New resources coming soon.</p>
          ) : (
            <div className="grid items-stretch gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {resources.map((resource) => (
                <article key={resource.id} className="group flex flex-col overflow-hidden rounded-[24px] border border-[#dfe7e1] bg-white shadow-[0_14px_34px_-18px_rgba(31,61,52,0.28)] transition hover:-translate-y-1">
                  <Link href={`/post/${encodeURIComponent(resource.slug)}`} className="relative block aspect-[16/10] overflow-hidden bg-[#eaf2ec]">
                    {resource.featuredImage?.url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={resource.featuredImage.url} alt={resource.featuredImage.altText || resource.title} loading="lazy" className="h-full w-full object-contain" />
                    ) : (
                      <div className="flex h-full items-center justify-center font-serif text-2xl font-bold text-[#3f6b5a]">OWN YOUR MIND</div>
                    )}
                    <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#3f6b5a]">{resource.tag || "Guide"}</span>
                  </Link>
                  <div className="flex flex-1 flex-col p-5">
                    <h2 className="font-serif text-xl font-bold leading-snug text-[#1f3d34]">
                      <Link href={`/post/${encodeURIComponent(resource.slug)}`}>{resource.title}</Link>
                    </h2>
                    <p className="mt-3 flex-1 text-sm leading-relaxed text-[#5d6d66]">{resource.excerpt}</p>
                    <Link href={`/post/${encodeURIComponent(resource.slug)}`} className="mt-5 text-sm font-bold text-[#3f6b5a] hover:text-[#1f3d34]">Read Resource →</Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}