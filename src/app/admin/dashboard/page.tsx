"use client";

import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import Link from "next/link";

/* ---------- TYPES ---------- */
type PostItem = {
  id: string;
  title: string;
  slug: string;
  category: string;
  status: "draft" | "published";
  updatedAt: string | null;
};

/* ---------- HELPERS ---------- */
async function fetchJson(url: string): Promise<Record<string, unknown>> {
  const res = await fetch(url, { credentials: "include", cache: "no-store" });
  if (!res.ok) throw new Error("Request failed");
  const data: unknown = await res.json();
  if (data && typeof data === "object") return data as Record<string, unknown>;
  throw new Error("Invalid response");
}

function toPostItem(value: unknown): PostItem | null {
  if (!value || typeof value !== "object") return null;
  const v = value as Record<string, unknown>;
  const id = typeof v.id === "string" ? v.id : "";
  if (!id) return null;

  return {
    id,
    title: typeof v.title === "string" && v.title.trim() ? v.title : "Untitled",
    slug: typeof v.slug === "string" ? v.slug : "",
    category: typeof v.category === "string" ? v.category : "",
    status: ["published", "approved", "active"].includes(typeof v.status === "string" ? v.status.toLowerCase() : "") ? "published" : "draft",
    updatedAt: typeof v.updatedAt === "string" ? v.updatedAt : null,
  };
}

function formatDate(iso: string | null): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" }).format(date);
}

const tiles = [
  ["#cfe5d6", "#3f6b5a"],
  ["#f6dcc1", "#b9825a"],
  ["#d9e4f2", "#4a6fa5"],
  ["#eadcf0", "#7a5a96"],
  ["#f4e3e3", "#a0524a"],
  ["#fdf0c8", "#8a6d12"],
];

function tileFor(text: string) {
  let sum = 0;
  for (let i = 0; i < text.length; i++) sum += text.charCodeAt(i);
  return tiles[sum % tiles.length];
}

/* ---------- ICONS ---------- */
function Svg({ children, size = 22 }: { children: ReactNode; size?: number }) {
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

const PostsIcon = () => (
  <Svg>
    <rect x="4" y="3" width="16" height="18" rx="2" />
    <line x1="8" y1="8" x2="16" y2="8" />
    <line x1="8" y1="12" x2="16" y2="12" />
    <line x1="8" y1="16" x2="13" y2="16" />
  </Svg>
);
const CheckIcon = () => (
  <Svg>
    <path d="M22 11.1V12a10 10 0 1 1-5.9-9.1" />
    <polyline points="22 4 12 14 9 11" />
  </Svg>
);
const GridIcon = () => (
  <Svg>
    <rect x="3" y="3" width="7" height="7" rx="1.5" />
    <rect x="14" y="3" width="7" height="7" rx="1.5" />
    <rect x="3" y="14" width="7" height="7" rx="1.5" />
    <rect x="14" y="14" width="7" height="7" rx="1.5" />
  </Svg>
);
const PlusIcon = () => (
  <Svg>
    <line x1="12" y1="5" x2="12" y2="19" />
    <line x1="5" y1="12" x2="19" y2="12" />
  </Svg>
);
const SlidersIcon = () => (
  <Svg>
    <line x1="4" y1="7" x2="20" y2="7" />
    <line x1="4" y1="12" x2="20" y2="12" />
    <line x1="4" y1="17" x2="20" y2="17" />
    <circle cx="9" cy="7" r="2" fill="currentColor" />
    <circle cx="15" cy="12" r="2" fill="currentColor" />
    <circle cx="8" cy="17" r="2" fill="currentColor" />
  </Svg>
);
const ChevronIcon = () => (
  <Svg size={18}>
    <polyline points="9 6 15 12 9 18" />
  </Svg>
);
const ArrowIcon = () => (
  <Svg size={16}>
    <line x1="5" y1="12" x2="19" y2="12" />
    <polyline points="13 6 19 12 13 18" />
  </Svg>
);
const AlertIcon = () => (
  <Svg size={26}>
    <circle cx="12" cy="12" r="10" />
    <line x1="12" y1="8" x2="12" y2="12" />
    <line x1="12" y1="16" x2="12.01" y2="16" />
  </Svg>
);

/* ---------- DATA ---------- */
const quickActions = [
  {
    title: "Write New Article",
    text: "Create and publish content",
    href: "/admin/dashboard/posts/new",
    icon: <PlusIcon />,
    tint: "#e4f1e8",
    color: "#3f6b5a",
  },
  {
    title: "Manage Articles",
    text: "Edit and organize your posts",
    href: "/admin/dashboard/posts",
    icon: <PostsIcon />,
    tint: "#f6e8d8",
    color: "#b9825a",
  },
  {
    title: "Manage Categories",
    text: "Organize your blog topics",
    href: "/admin/dashboard/categories",
    icon: <GridIcon />,
    tint: "#e3ebf6",
    color: "#4a6fa5",
  },
  {
    title: "Dashboard Settings",
    text: "Configure your workspace",
    href: "/admin/dashboard/settings",
    icon: <SlidersIcon />,
    tint: "#eadcf0",
    color: "#7a5a96",
  },
];

/* ---------- PAGE ---------- */
export default function AdminDashboardPage() {
  const [posts, setPosts] = useState<PostItem[] | null>(null);
  const [contentCount, setContentCount] = useState<number | null>(null);
  const [postsError, setPostsError] = useState(false);
  const [categoryCount, setCategoryCount] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let alive = true;

    async function run() {
      const [postsResult, quizzesResult, storiesResult, podcastsResult, webinarsResult, categoriesResult] = await Promise.allSettled([
        fetchJson("/api/admin/posts"),
        fetchJson("/api/admin/quizzes"),
        fetchJson("/api/admin/personal-stories"),
        fetchJson("/api/admin/podcasts"),
        fetchJson("/api/admin/webinars"),
        fetchJson("/api/admin/categories"),
      ]);

      if (!alive) return;

      const articleItems =
        postsResult.status === "fulfilled" && Array.isArray(postsResult.value.posts)
          ? postsResult.value.posts : [];

      const quizItems =
        quizzesResult.status === "fulfilled" && Array.isArray(quizzesResult.value.quizzes)
          ? quizzesResult.value.quizzes : [];

      const storyItems =
        storiesResult.status === "fulfilled" && Array.isArray(storiesResult.value.stories)
          ? storiesResult.value.stories : [];

      const podcastItems =
        podcastsResult.status === "fulfilled" && Array.isArray(podcastsResult.value.podcasts)
          ? podcastsResult.value.podcasts : [];

      const webinarItems =
        webinarsResult.status === "fulfilled" && Array.isArray(webinarsResult.value.webinars)
          ? webinarsResult.value.webinars : [];

      const allSourcesLoaded = [
        postsResult, quizzesResult, storiesResult, podcastsResult, webinarsResult,
      ].every((result) => result.status === "fulfilled");

      const list = [
        ...articleItems,
        ...quizItems,
        ...storyItems,
        ...podcastItems,
        ...webinarItems,
      ]
        .map(toPostItem)
        .filter((item): item is PostItem => item !== null);

      list.sort((a, b) =>
        new Date(b.updatedAt || 0).getTime() -
        new Date(a.updatedAt || 0).getTime()
      );

      setPosts(list);
      setContentCount(allSourcesLoaded ? list.length : null);
      setPostsError(!allSourcesLoaded);
      if (categoriesResult.status === "fulfilled" && Array.isArray(categoriesResult.value.categories)) {
        setCategoryCount(categoriesResult.value.categories.length);
      } else {
        setCategoryCount(null);
      }
      setLoading(false);
    }

    void run();
    return () => {
      alive = false;
    };
  }, [refreshKey]);

  function reload() {
    setLoading(true);
    setRefreshKey((k) => k + 1);
  }

  const total = contentCount;
  const published = posts ? posts.filter((p) => p.status === "published").length : null;
  const drafts = total !== null && published !== null ? total - published : null;
  const recent = posts ? posts.slice(0, 5) : [];

  const show = (value: number | null) => (loading || value === null ? "\u2014" : value.toLocaleString());

  const stats = [
    {
      title: "Total Articles",
      value: show(total),
      text: drafts !== null && !loading ? `${published} published · ${drafts} drafts` : "All articles in your blog",
      icon: <PostsIcon />,
      tint: "#e4f1e8",
      color: "#3f6b5a",
    },
    {
      title: "Published Posts",
      value: show(published),
      text: "Live on your website",
      icon: <CheckIcon />,
      tint: "#f6e8d8",
      color: "#b9825a",
    },
    {
      title: "Categories",
      value: show(categoryCount),
      text: "Organize your content",
      icon: <GridIcon />,
      tint: "#e3ebf6",
      color: "#4a6fa5",
    },
  ];

  return (
    <div className="mx-auto max-w-[1500px] space-y-8 px-5 py-8 sm:px-8 lg:px-10">
      {/* Welcome banner */}
      <section className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-[#16322a] via-[#3f6b5a] to-[#6f9a86] px-7 py-10 text-white shadow-[0_30px_60px_-34px_rgba(31,61,52,0.8)] sm:px-10">
        <div
          className="pointer-events-none absolute inset-0 opacity-60"
          style={{
            backgroundImage: "radial-gradient(rgba(255,255,255,0.14) 1px, transparent 1px)",
            backgroundSize: "26px 26px",
          }}
        />
        <div className="pointer-events-none absolute -right-16 -top-16 h-72 w-72 rounded-full bg-[#e8b88a]/25 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-10 h-60 w-60 rounded-full bg-white/10 blur-3xl" />

        <div className="relative flex flex-wrap items-center justify-between gap-8">
          <div className="max-w-[620px]">
            <p className="text-[13px] font-semibold uppercase tracking-[0.22em] text-white/75">
              Welcome back, Admin
            </p>
            <h1 className="mt-3 font-serif text-[36px] font-bold leading-[1.1] sm:text-[46px]">
              Your content at a{" "}
              <span className="text-[#ffad66]">
                glance.
              </span>
            </h1>
            <p className="mt-4 text-[16px] leading-relaxed text-white/80">
              Manage your blog, organize articles, and keep track of your publishing activity.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              href="/admin/dashboard/posts/new"
              className="group inline-flex items-center gap-3 rounded-full bg-white py-2 pl-6 pr-2 text-[14px] font-bold text-[#1f3d34] shadow-[0_18px_32px_-16px_rgba(0,0,0,0.55)] transition-all hover:-translate-y-0.5 hover:bg-[#fbf6ec]"
            >
              Write New Article
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#1f3d34] text-white transition-transform group-hover:translate-x-0.5">
                <ArrowIcon />
              </span>
            </Link>
            <Link
              href="/admin/dashboard/categories"
              className="rounded-full border border-white/40 bg-white/10 px-6 py-3 text-[14px] font-semibold text-white backdrop-blur-sm transition-all hover:-translate-y-0.5 hover:bg-white/20"
            >
              Manage Categories
            </Link>
          </div>
        </div>
      </section>

      {/* Statistics */}
      <section>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-serif text-[24px] font-bold text-[#1f3d34]">Performance Overview</h3>
          <span className="text-xs text-[#94a098]">Live data from your articles and categories</span>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => (
            <div
              key={stat.title}
              className="rounded-3xl border border-[#e5eae3] bg-white p-6 shadow-[0_14px_34px_-24px_rgba(31,61,52,0.35)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_26px_48px_-22px_rgba(31,61,52,0.4)]"
            >
              <div className="flex items-center justify-between">
                <p className="text-[14px] font-semibold text-[#829087]">{stat.title}</p>
                <span
                  className="flex h-12 w-12 items-center justify-center rounded-2xl"
                  style={{ background: stat.tint, color: stat.color }}
                >
                  {stat.icon}
                </span>
              </div>
              <p className="mt-5 font-serif text-[40px] font-bold leading-none text-[#1f3d34]">{stat.value}</p>
              <p className="mt-3 text-[13px] text-[#98a39b]">{stat.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Recent + Quick actions */}
      <section className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        {/* Recent Articles */}
        <div className="rounded-3xl border border-[#e5eae3] bg-white shadow-[0_14px_34px_-24px_rgba(31,61,52,0.35)]">
          <div className="flex items-center justify-between border-b border-[#edf0eb] px-6 py-5">
            <div>
              <h3 className="font-serif text-[22px] font-bold text-[#1f3d34]">Recent Articles</h3>
              <p className="mt-1 text-xs text-[#929e95]">Your latest content activity</p>
            </div>
            <Link
              href="/admin/dashboard/posts"
              className="inline-flex items-center gap-2 text-[13px] font-bold text-[#3f6b5a] transition-colors hover:text-[#b9825a]"
            >
              View All
              <ArrowIcon />
            </Link>
          </div>

          {/* Loading */}
          {loading && (
            <div className="divide-y divide-[#edf0eb]">
              {[0, 1, 2, 3].map((n) => (
                <div key={n} className="flex items-center gap-4 px-6 py-4">
                  <div className="h-12 w-12 animate-pulse rounded-2xl bg-[#edf2ee]" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 w-2/3 animate-pulse rounded-full bg-[#edf2ee]" />
                    <div className="h-3 w-1/3 animate-pulse rounded-full bg-[#edf2ee]" />
                  </div>
                  <div className="h-7 w-20 animate-pulse rounded-full bg-[#edf2ee]" />
                </div>
              ))}
            </div>
          )}

          {/* Error */}
          {!loading && postsError && (
            <div className="flex min-h-[280px] flex-col items-center justify-center px-6 py-10 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#fdf0ee] text-[#a14a3b]">
                <AlertIcon />
              </div>
              <h4 className="mt-5 text-[15px] font-bold text-[#385243]">Could not load articles</h4>
              <p className="mt-2 max-w-xs text-[13px] leading-5 text-[#929e95]">
                Please check your connection and try again.
              </p>
              <button
                type="button"
                onClick={reload}
                className="mt-6 rounded-full bg-gradient-to-b from-[#3f6b5a] to-[#1f3d34] px-6 py-2.5 text-[13px] font-bold text-white shadow-[0_14px_26px_-14px_rgba(31,61,52,0.8)] transition-all hover:-translate-y-0.5"
              >
                Retry
              </button>
            </div>
          )}

          {/* Empty */}
          {!loading && !postsError && recent.length === 0 && (
            <div className="flex min-h-[280px] flex-col items-center justify-center px-6 py-10 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#edf4ee] text-[#6f9a86]">
                <PostsIcon />
              </div>
              <h4 className="mt-5 text-[15px] font-bold text-[#385243]">No articles yet</h4>
              <p className="mt-2 max-w-xs text-[13px] leading-5 text-[#929e95]">
                Write your first article and it will show up here with its publishing status.
              </p>
              <Link
                href="/admin/dashboard/posts/new"
                className="mt-6 rounded-full bg-gradient-to-b from-[#3f6b5a] to-[#1f3d34] px-6 py-2.5 text-[13px] font-bold text-white shadow-[0_14px_26px_-14px_rgba(31,61,52,0.8)] transition-all hover:-translate-y-0.5"
              >
                Create Your First Article
              </Link>
            </div>
          )}

          {/* List */}
          {!loading && !postsError && recent.length > 0 && (
            <ul className="divide-y divide-[#edf0eb]">
              {recent.map((post) => {
                const [bg, fg] = tileFor(post.category || post.title);
                const isPublished = post.status === "published";
                const meta = [post.category, formatDate(post.updatedAt)].filter(Boolean).join("  •  ");

                return (
                  <li
                    key={post.id}
                    className="flex items-center gap-4 px-6 py-4 transition-colors hover:bg-[#f8faf7]"
                  >
                    <span
                      className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl font-serif text-[18px] font-bold"
                      style={{ background: bg, color: fg }}
                    >
                      {post.title.charAt(0).toUpperCase()}
                    </span>

                    <div className="min-w-0 flex-1">
                      {isPublished && post.slug ? (
                        <Link
                          href={`/blogs/${post.slug}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="line-clamp-1 font-semibold text-[#1f3d34] transition-colors hover:text-[#b9825a]"
                        >
                          {post.title}
                        </Link>
                      ) : (
                        <p className="line-clamp-1 font-semibold text-[#1f3d34]">{post.title}</p>
                      )}
                      {meta && <p className="mt-1 truncate text-xs text-[#929e95]">{meta}</p>}
                    </div>

                    <span
                      className={`inline-flex shrink-0 items-center gap-2 rounded-full px-3 py-1 text-[12px] font-bold ${
                        isPublished ? "bg-[#e4f1e8] text-[#3f6b5a]" : "bg-[#f6ece1] text-[#b9825a]"
                      }`}
                    >
                      <span className={`h-1.5 w-1.5 rounded-full ${isPublished ? "bg-[#6f9a86]" : "bg-[#d4a273]"}`} />
                      {isPublished ? "Published" : "Draft"}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Quick Actions */}
        <div className="rounded-3xl border border-[#e5eae3] bg-white shadow-[0_14px_34px_-24px_rgba(31,61,52,0.35)]">
          <div className="border-b border-[#edf0eb] px-6 py-5">
            <h3 className="font-serif text-[22px] font-bold text-[#1f3d34]">Quick Actions</h3>
            <p className="mt-1 text-xs text-[#929e95]">Frequently used tools</p>
          </div>

          <div className="space-y-3 p-5">
            {quickActions.map((action) => (
              <Link
                key={action.title}
                href={action.href}
                className="group flex items-center gap-4 rounded-2xl border border-[#edf0eb] p-4 transition-all hover:-translate-y-0.5 hover:border-[#cbdccc] hover:bg-[#f8faf6] hover:shadow-[0_14px_28px_-20px_rgba(31,61,52,0.4)]"
              >
                <span
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl"
                  style={{ background: action.tint, color: action.color }}
                >
                  {action.icon}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[14px] font-bold text-[#385243]">{action.title}</span>
                  <span className="mt-1 block text-xs text-[#929e95]">{action.text}</span>
                </span>
                <span className="text-[#91a095] transition-transform group-hover:translate-x-1">
                  <ChevronIcon />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <footer className="border-t border-[#e4eae2] pt-5 text-center text-xs text-[#9aa59d]">
        OWN YOUR MIND Admin Panel · Content Management Workspace
      </footer>
    </div>
  );
}



