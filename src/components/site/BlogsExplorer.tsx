"use client";

import { useEffect, useMemo, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import Link from "next/link";

/* ---------- TYPES ---------- */
export type BlogListItem = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  category: string;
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

function pageList(current: number, total: number): (number | "...")[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const list: (number | "...")[] = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);
  if (start > 2) list.push("...");
  for (let i = start; i <= end; i++) list.push(i);
  if (end < total - 1) list.push("...");
  list.push(total);
  return list;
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
const ChevronLeft = () => (
  <Svg size={16}>
    <polyline points="15 6 9 12 15 18" />
  </Svg>
);
const ChevronRight = () => (
  <Svg size={16}>
    <polyline points="9 6 15 12 9 18" />
  </Svg>
);

/* ---------- CARD ---------- */
function BlogCard({ post }: { post: BlogListItem }) {
  const href = `/blogs/${post.slug}`;

  return (
    <article className="group flex flex-col overflow-hidden rounded-[28px] border border-[var(--line)] bg-white shadow-[0_14px_34px_-18px_rgba(31,61,52,0.28)] transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_28px_54px_-20px_rgba(31,61,52,0.4)]">
      <Link href={href} className="block">
        <div
          className="relative aspect-[16/10] w-full overflow-hidden"
          style={{ background: gradientFor(post.category || post.title) }}
        >
          {post.imageUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={post.imageUrl}
              alt={post.imageAlt}
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent" />
          <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#3f6b5a] shadow-sm backdrop-blur-sm">
            {post.category || "Article"}
          </span>
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-6">
        <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-[var(--muted)]">
          {post.dateLabel}
        </p>
        <h3 className="mt-3 font-serif text-[22px] font-bold leading-snug text-[var(--forest)]">
          <Link href={href}>
            <span className="box-decoration-clone bg-gradient-to-r from-[#b9825a] to-[#b9825a] bg-[length:0%_2px] bg-left-bottom bg-no-repeat pb-1 transition-[background-size] duration-500 ease-out group-hover:bg-[length:100%_2px]">
              {post.title}
            </span>
          </Link>
        </h3>
        <Link href={href} className="mt-auto inline-flex items-center gap-3 pt-6 text-[14px] font-bold text-[#1f3d34]">
          <span className="bg-gradient-to-r from-[#b9825a] to-[#b9825a] bg-[length:0%_1.5px] bg-left-bottom bg-no-repeat pb-0.5 transition-[background-size] duration-500 ease-out group-hover:bg-[length:100%_1.5px]">
            Read Blog
          </span>
          <span className="flex h-8 w-8 items-center justify-center rounded-full border border-[#b9825a]/50 text-[#b9825a] transition-all duration-300 group-hover:border-[#b9825a] group-hover:bg-[#b9825a] group-hover:text-white">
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
}: {
  posts: BlogListItem[];
  loadFailed?: boolean;
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [page, setPage] = useState(1);

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(posts.map((p) => p.category).filter(Boolean))).sort()],
    [posts],
  );

  /* Home page ke mood buttons (?search=Anxiety) ke liye */
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const q = params.get("search") ?? "";
    const c = (params.get("category") ?? "").toLowerCase();
    const match = categories.find((x) => x.toLowerCase() === c);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (match) setCategory(match);
    if (q) setQuery(q);
  }, [categories]);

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

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const current = Math.min(page, totalPages);
  const startIndex = (current - 1) * PER_PAGE;
  const visible = filtered.slice(startIndex, startIndex + PER_PAGE);

  function changeQuery(value: string) {
    setQuery(value);
    setPage(1);
  }

  function changeCategory(value: string) {
    setCategory(value);
    setPage(1);
  }

  function clearAll() {
    setQuery("");
    setCategory("All");
    setPage(1);
  }

  function goTo(p: number) {
    setPage(p);
    document.getElementById("results")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
  }

  const noPostsAtAll = posts.length === 0;

  return (
    <>
      {/* Page banner */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#16322a] via-[#3f6b5a] to-[#6f9a86] pb-28 pt-16 text-center text-white">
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
            className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-5 py-2 text-[13px] font-semibold uppercase tracking-[0.2em] text-white/90 backdrop-blur-sm"
          >
            <Link href="/" className="transition-colors hover:text-[#e8b88a]">
              Home
            </Link>
            <span>/</span>
            <span className="text-[#e8b88a]">Blogs</span>
          </nav>

          <h1 className="mt-7 font-serif text-[44px] font-bold leading-[1.08] md:text-[64px]">
            Stories & Ideas for a{" "}
            <span className="bg-gradient-to-r from-[#f9ead9] to-[#e8b88a] bg-clip-text text-transparent">
              Calmer Mind
            </span>
          </h1>
          <p className="mx-auto mt-5 max-w-[620px] text-[17px] leading-relaxed text-white/80">
            Immerse yourself in our posts and unravel from the stress and problems you carry.
          </p>

          <form
            onSubmit={onSubmit}
            role="search"
            className="mx-auto mt-9 flex max-w-[620px] items-center rounded-full bg-white p-1.5 shadow-[0_24px_48px_-22px_rgba(0,0,0,0.6)]"
          >
            <span className="pl-5 text-[#89968d]">
              <SearchIcon />
            </span>
            <input
              type="text"
              value={query}
              onChange={(e) => changeQuery(e.target.value)}
              placeholder="Search articles, topics or feelings"
              aria-label="Search blogs"
              className="min-w-0 flex-1 bg-transparent px-4 py-3 text-[15px] text-[var(--ink)] outline-none placeholder:text-[#9aa8a1]"
            />
            {query && (
              <button
                type="button"
                onClick={() => changeQuery("")}
                aria-label="Clear search"
                className="mr-2 flex h-9 w-9 items-center justify-center rounded-full text-[#5d6d66] transition-colors hover:bg-[#f0f5ef]"
              >
                <XIcon />
              </button>
            )}
            <button
              type="submit"
              className="rounded-full bg-gradient-to-b from-[#3f6b5a] to-[#1f3d34] px-7 py-3 text-[14px] font-bold text-white shadow-md ring-1 ring-inset ring-white/15 transition-all hover:-translate-y-0.5"
            >
              Search
            </button>
          </form>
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
      <section id="results" className="scroll-mt-24 pb-24 pt-6">
        <div className="mx-auto max-w-[1240px] px-4">
          {!noPostsAtAll && (
            <>
              {/* Category chips */}
              <div className="-mx-4 overflow-x-auto px-4 pb-2">
                <div className="flex w-max gap-3 md:w-auto md:flex-wrap md:justify-center">
                  {categories.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => changeCategory(c)}
                      className={`whitespace-nowrap rounded-full px-6 py-2.5 text-[14px] font-semibold transition-all ${
                        category === c
                          ? "bg-gradient-to-b from-[#3f6b5a] to-[#1f3d34] text-white shadow-[0_14px_26px_-14px_rgba(31,61,52,0.8)] ring-1 ring-inset ring-white/15"
                          : "border border-[var(--line)] bg-white text-[var(--sage-dark)] hover:-translate-y-0.5 hover:border-[#6f9a86]"
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>

              {/* Result info */}
              <div className="mb-8 mt-8 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--line)] pb-4">
                <p className="text-[14px] text-[var(--muted)]">
                  {filtered.length === 0 ? (
                    "No articles to show"
                  ) : (
                    <>
                      Showing{" "}
                      <span className="font-bold text-[var(--forest)]">
                        {startIndex + 1}-{startIndex + visible.length}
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
            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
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

          {/* Pagination */}
          {totalPages > 1 && (
            <nav aria-label="Pagination" className="mt-14 flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => goTo(current - 1)}
                disabled={current === 1}
                aria-label="Previous page"
                className="flex h-11 items-center gap-1.5 rounded-full border border-[var(--line)] bg-white px-4 text-[14px] font-semibold text-[var(--sage-dark)] transition-all hover:border-[#6f9a86] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft />
                Prev
              </button>

              {pageList(current, totalPages).map((item, i) =>
                item === "..." ? (
                  <span key={`dots-${i}`} className="px-2 text-[var(--muted)]">
                    ...
                  </span>
                ) : (
                  <button
                    key={item}
                    type="button"
                    onClick={() => goTo(item)}
                    aria-label={`Page ${item}`}
                    aria-current={item === current ? "page" : undefined}
                    className={`flex h-11 w-11 items-center justify-center rounded-full text-[14px] font-bold transition-all ${
                      item === current
                        ? "bg-gradient-to-b from-[#3f6b5a] to-[#1f3d34] text-white shadow-[0_14px_26px_-14px_rgba(31,61,52,0.8)] ring-1 ring-inset ring-white/15"
                        : "border border-[var(--line)] bg-white text-[var(--sage-dark)] hover:border-[#6f9a86]"
                    }`}
                  >
                    {item}
                  </button>
                ),
              )}

              <button
                type="button"
                onClick={() => goTo(current + 1)}
                disabled={current === totalPages}
                aria-label="Next page"
                className="flex h-11 items-center gap-1.5 rounded-full border border-[var(--line)] bg-white px-4 text-[14px] font-semibold text-[var(--sage-dark)] transition-all hover:border-[#6f9a86] disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
                <ChevronRight />
              </button>
            </nav>
          )}
        </div>
      </section>
    </>
  );
}