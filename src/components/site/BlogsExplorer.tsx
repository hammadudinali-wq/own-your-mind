"use client";
import WebsiteHeading from "@/components/site/WebsiteHeading";

import { useMemo, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import Link from "next/link";

/* ---------- TYPES ---------- */
export type BlogListItem = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  category: string;
  regions?: string[];
  dateLabel: string;
  imageUrl: string;
  imageAlt: string;
};

const PER_PAGE = 9;

const gradients = [
  ["#cfe5d6", "#9fc7b3"],
  ["#f6dcc1", "#e8b88a"],
  ["#d9e4f2", "#a9c1e3"],
  ["#eadcf0", "#c9aedb"],
  ["#f4e3e3", "#e3b5b5"],
  ["#fdf0c8", "#f0d27d"],
];

function gradientFor(text: string) {
  let sum = 0;
  for (let i = 0; i < text.length; i++) sum += text.charCodeAt(i);
  const [a, b] = gradients[sum % gradients.length];
  return `linear-gradient(135deg, ${a}, ${b})`;
}



/* ---------- ICONS ---------- */
function Svg({ children, size = 18 }: { children: ReactNode; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

const ArrowIcon = ({ size = 14 }: { size?: number }) => (
  <Svg size={size}>
    <line x1="5" y1="12" x2="19" y2="12" />
    <polyline points="13 6 19 12 13 18" />
  </Svg>
);
const SearchIcon = () => (
  <Svg size={20}>
    <circle cx="11" cy="11" r="7" />
    <line x1="21" y1="21" x2="16.5" y2="16.5" />
  </Svg>
);
const XIcon = () => (
  <Svg size={16}>
    <line x1="6" y1="6" x2="18" y2="18" />
    <line x1="18" y1="6" x2="6" y2="18" />
  </Svg>
);


/* ---------- CARD ---------- */
function BlogCard({ post }: { post: BlogListItem }) {
  const href = `/post/${post.slug}`;

  return (
    <article className="group flex h-full flex-col rounded-[20px] border border-[var(--line)] bg-white shadow-[0_10px_26px_-16px_rgba(31,61,52,0.28)] transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_28px_54px_-20px_rgba(31,61,52,0.4)]">
      <Link href={href} className="block rounded-t-[20px]">
        <div className="relative aspect-[16/10] w-full overflow-hidden rounded-t-[20px] bg-[#E9F0EA]">
          {post.imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={post.imageUrl}
              alt={post.imageAlt || post.title}
              loading="lazy"
              className="block h-full w-full object-contain object-center"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-sm font-medium text-[#5d6d66]">
              OWN YOUR MIND
            </div>
          )}

          <span className="absolute left-3 top-3 z-10 rounded-full border border-white/80 bg-white/95 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[#3f6b5a] shadow-sm">
            {post.category || "Article"}
          </span>
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-4">
        {post.regions && post.regions.length > 0 && (
          <div className="mb-3 mt-1 flex flex-wrap gap-1.5">
            {post.regions.map((region) => {
              const regionSlug = region.toLowerCase().trim().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
              return (
                <Link key={region} href={`/regions/${encodeURIComponent(regionSlug)}`} className="rounded-full bg-[#eaf2ec] px-2.5 py-1 text-[10px] font-semibold text-[#3f6b5a] hover:bg-[#d5e2d9]">
                  {region}
                </Link>
              );
            })}
          </div>
        )}
        <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-[var(--muted)]">
          {post.dateLabel}
        </p>
        <h3 className="mt-2 font-serif text-[19px] font-bold leading-snug text-[var(--forest)]">
          <Link href={href}>
            <span className="box-decoration-clone bg-gradient-to-r from-[#b9825a] to-[#b9825a] bg-[length:0%_2px] bg-left-bottom bg-no-repeat pb-1 transition-[background-size] duration-500 ease-out group-hover:bg-[length:100%_2px]">
              {post.title}
            </span>
          </Link>
        </h3>
        <Link href={href} className="mt-auto inline-flex items-center gap-2 pt-4 text-[13px] font-bold text-[#1f3d34]">
          <span className="bg-gradient-to-r from-[#b9825a] to-[#b9825a] bg-[length:0%_1.5px] bg-left-bottom bg-no-repeat pb-0.5 transition-[background-size] duration-500 ease-out group-hover:bg-[length:100%_1.5px]">
            Read Blog
          </span>
          <span className="flex h-7 w-7 items-center justify-center rounded-full border border-[#b9825a]/50 text-[#b9825a] transition-all duration-300 group-hover:border-[#b9825a] group-hover:bg-[#b9825a] group-hover:text-white">
            <ArrowIcon />
          </span>
        </Link>
      </div>
    </article>
  );
}

/* ---------- EXPLORER ---------- */
export default function BlogsExplorer({
  posts,
  loadFailed = false,
  pageTitle,
  pageHeadingId,
  pageDescription,
  breadcrumbLabel,
  imageFit = "contain",
}: {
  posts: BlogListItem[];
  loadFailed?: boolean;
  pageTitle?: string;
  pageHeadingId?: string;
  pageDescription?: string;
  breadcrumbLabel?: string;
  imageFit?: "cover" | "contain";
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [visibleCount, setVisibleCount] = useState(PER_PAGE);

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(posts.map((p) => p.category).filter(Boolean))).sort()],
    [posts],
  );

  /* Home page ke mood buttons (?search=Anxiety) ke liye */
const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter((p) => {
      const matchesCategory = category === "All" || p.category === category;
      const matchesQuery =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.excerpt.toLowerCase().includes(q);
      return matchesCategory && matchesQuery;
    });
  }, [posts, query, category]);

  const visible = filtered.slice(0, visibleCount);

  function changeQuery(value: string) {
    setQuery(value);
    setVisibleCount(PER_PAGE);
  }

  function changeCategory(value: string) {
    setCategory(value);
    setVisibleCount(PER_PAGE);
  }

  function clearAll() {
    setQuery("");
    setCategory("All");
    setVisibleCount(PER_PAGE);
  }

  

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
  }

  const noPostsAtAll = posts.length === 0;

  return (
    <>
      {/* Page banner */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#16322a] via-[#3f6b5a] to-[#6f9a86] pb-16 pt-16 text-center text-white">
        <div
          className="pointer-events-none absolute inset-0 opacity-60"
          style={{
            backgroundImage: "radial-gradient(rgba(255,255,255,0.14) 1px, transparent 1px)",
            backgroundSize: "28px 28px",
          }}
        />
        <div className="pointer-events-none absolute -left-24 top-6 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
        <div className="pointer-events-none absolute -right-24 bottom-0 h-80 w-80 rounded-full bg-[#e8b88a]/20 blur-3xl" />

        <div className="relative mx-auto max-w-[860px] px-4">
          <nav
            aria-label="Breadcrumb"
            className="inline-flex max-w-full flex-wrap items-center justify-center gap-x-2 gap-y-1 rounded-full border border-white/25 bg-white/10 px-3 py-2 text-center text-[11px] font-semibold uppercase tracking-[0.12em] text-white/90 backdrop-blur-sm sm:gap-2 sm:px-5 sm:text-[13px] sm:tracking-[0.2em]"
          >
            <Link href="/" className="transition-colors hover:text-[#F4C7A1]">
              Home
            </Link>
            <span>/</span>
            <span className="text-[#F4C7A1]">{breadcrumbLabel ?? "Blogs"}</span>
          </nav>

          <WebsiteHeading id={pageHeadingId ?? "blogs-title"} fallback={pageTitle ?? "Stories & Ideas for a Calmer Mind"} as="h1" className="mt-7 font-serif text-[44px] font-bold leading-[1.08] md:text-[64px]" />
          <p className="mx-auto mt-5 max-w-[620px] text-[17px] leading-relaxed text-white/80">
            {pageDescription ?? "Immerse yourself in our posts and unravel from the stress and problems you carry."}
          </p>
        </div>

        <svg
          className="absolute bottom-0 left-0 w-full"
          viewBox="0 0 1440 90"
          preserveAspectRatio="none"
          fill="#f7f5ef"
          aria-hidden="true"
        >
          <path d="M0,50 C240,100 480,0 720,40 C960,80 1200,20 1440,60 L1440,90 L0,90 Z" />
        </svg>
      </section>

      {/* Filters + grid */}
      <section id="results" className="scroll-mt-24 pb-16 pt-4">
        <div className="mx-auto max-w-[1240px] px-4">
          {!noPostsAtAll && (
            <>

              {/* Result info */}
              <div className="mb-6 mt-3 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--line)] pb-4">
                <p className="text-[14px] text-[var(--muted)]">
                  {filtered.length === 0 ? (
                    "No articles to show"
                  ) : (
                    <>
                      Showing{" "}
                      <span className="font-bold text-[var(--forest)]">
                        {visible.length}
                      </span>{" "}
                      of <span className="font-bold text-[var(--forest)]">{filtered.length}</span> articles
                    </>
                  )}
                </p>
                {(query || category !== "All") && (
                  <button
                    type="button"
                    onClick={clearAll}
                    className="text-[14px] font-bold text-[var(--coffee)] hover:underline"
                  >
                    Clear filters
                  </button>
                )}
              </div>
            </>
          )}

          {/* Grid / empty states */}
          {visible.length > 0 ? (
            <div className="grid items-stretch gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {visible.map((p) => (
                <BlogCard key={p.id} post={p} />
              ))}
            </div>
          ) : (
            <div className="mx-auto max-w-[520px] rounded-[28px] border border-[var(--line)] bg-white px-8 py-16 text-center shadow-[0_14px_34px_-18px_rgba(31,61,52,0.28)]">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#edf4ee] text-[#6f9a86]">
                <SearchIcon />
              </div>
              <h3 className="mt-5 font-serif text-[26px] font-bold text-[var(--forest)]">
                {loadFailed
                  ? "Articles are unavailable right now"
                  : noPostsAtAll
                    ? "No articles published yet"
                    : "No articles found"}
              </h3>
              <p className="mt-3 text-[15px] leading-relaxed text-[var(--muted)]">
                {loadFailed
                  ? "Please refresh the page in a moment."
                  : noPostsAtAll
                    ? "New articles will appear here as soon as they are published."
                    : "Try a different search word or choose another topic."}
              </p>
              {!noPostsAtAll && !loadFailed && (
                <button
                  type="button"
                  onClick={clearAll}
                  className="mt-7 rounded-full bg-gradient-to-b from-[#3f6b5a] to-[#1f3d34] px-8 py-3 text-[14px] font-bold text-white shadow-[0_14px_26px_-14px_rgba(31,61,52,0.8)] transition-all hover:-translate-y-0.5"
                >
                  Show all articles
                </button>
              )}
            </div>
          )}
          {/* Load More */}
          {visible.length < filtered.length && (
            <div className="mt-12 flex flex-col items-center gap-3">
              <button
                type="button"
                onClick={() =>
                  setVisibleCount((count) =>
                    Math.min(count + PER_PAGE, filtered.length)
                  )
                }
                className="inline-flex items-center justify-center gap-3 rounded-full bg-gradient-to-b from-[#3f6b5a] to-[#1f3d34] px-9 py-4 text-[14px] font-bold text-white shadow-[0_14px_26px_-14px_rgba(31,61,52,0.8)] transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
              >
                Load More
                <ArrowIcon />
              </button>
            </div>
          )}
        </div>
      </section>
    </>
  );
}















