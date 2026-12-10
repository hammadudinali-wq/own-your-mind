"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

type ContentType = "Article" | "Quiz" | "Personal Story" | "Podcast" | "Webinar";
type Status = "published" | "draft" | "pending" | "trash";
type Filter = "all" | "published" | "pending" | "draft" | "trash";

type ContentItem = {
  id: string;
  key: string;
  type: ContentType;
  title: string;
  slug: string;
  category: string;
  status: Status;
  statusLabel: string;
  createdAt?: string | null;
  updatedAt?: string | null;
  imageUrl?: string;
  imageAlt?: string;
  manageHref: string;
  publicHref: string;
  canDelete: boolean;
};

type ApiData = Record<string, unknown>;

function asString(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

function asDate(value: unknown): string | null {
  if (typeof value === "string") return value;
  if (typeof value === "number") return new Date(value).toISOString();

  if (value && typeof value === "object" && "toDate" in value) {
    const toDate = (value as { toDate?: () => Date }).toDate;
    if (typeof toDate === "function") {
      try {
        return toDate.call(value).toISOString();
      } catch {
        return null;
      }
    }
  }

  return null;
}

function normalizeStatus(value: unknown): {
  status: Status;
  label: string;
} {
  const raw = asString(value, "draft").toLowerCase();
  if (raw === "trash") return { status: "trash", label: "Trash" };

  if (["published", "approved", "active"].includes(raw)) {
    return { status: "published", label: "Published" };
  }

  if (["pending", "under_review"].includes(raw)) {
    return { status: "pending", label: "Pending Review" };
  }

  if (raw === "rejected") {
    return { status: "draft", label: "Rejected" };
  }

  return { status: "draft", label: "Draft" };
}

function getImage(data: ApiData): string {
  const featured = data.featuredImage;

  if (featured && typeof featured === "object" && "url" in featured) {
    return asString((featured as { url?: unknown }).url);
  }

  return (
    asString(data.coverImageUrl) ||
    asString(data.imageUrl) ||
    asString(data.image)
  );
}

function makeItem(
  type: ContentType,
  raw: ApiData,
  manageHref: string,
  publicBase: string,
  canDelete = false
): ContentItem {
  const id = asString(raw.id);
  const title = asString(raw.title, "Untitled");
  const slug = asString(raw.slug);
  const status = normalizeStatus(raw.trashed === true ? "trash" : raw.status);
  const featured = raw.featuredImage as { altText?: unknown } | null;

  return {
    id,
    key: `${type}:${id}`,
    type,
    title,
    slug,
    category: asString(raw.category) || asString(raw.tag) || type,
    status: status.status,
    statusLabel: status.label,
    createdAt: asDate(raw.createdAt),
    updatedAt: asDate(raw.updatedAt) || asDate(raw.createdAt),
    imageUrl: getImage(raw),
    imageAlt: asString(featured?.altText) || title,
    manageHref,
    publicHref: slug ? `${publicBase}/${encodeURIComponent(slug)}` : "",
    canDelete,
  };
}

function formatDate(value?: string | null) {
  if (!value) return "Not available";
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Not available";

  return date.toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

async function fetchCollection(
  url: string,
  property: string
): Promise<ApiData[]> {
  const response = await fetch(url, {
    method: "GET",
    credentials: "include",
    cache: "no-store",
  });

  const data = (await response.json()) as ApiData;

  if (!response.ok) {
    throw new Error(
      asString(data.message) ||
      asString(data.error) ||
      `Unable to load ${property}.`
    );
  }

  const collection = data[property];

  if (!Array.isArray(collection)) {
    throw new Error(`Unexpected response while loading ${property}.`);
  }

  return collection as ApiData[];
}

export default function PostsPage() {
  const [posts, setPosts] = useState<ContentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [role, setRole] = useState<"administrator" | "editor" | "author">("author");

  const loadPosts = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const articles = await fetchCollection("/api/admin/posts", "posts");

      let combined: ContentItem[] = articles.map((item) =>
        makeItem("Article", item, "/admin/dashboard/posts", "/blogs", true)
      );

      if (role !== "author") {
        const results = await Promise.allSettled([
          fetchCollection("/api/admin/personal-stories", "stories"),
          fetchCollection("/api/admin/podcasts", "podcasts"),
          fetchCollection("/api/admin/webinars", "webinars"),
        ]);

        const [storiesResult, podcastsResult, webinarsResult] = results;
        const stories = storiesResult.status === "fulfilled" ? storiesResult.value : [];
        const podcasts = podcastsResult.status === "fulfilled" ? podcastsResult.value : [];
        const webinars = webinarsResult.status === "fulfilled" ? webinarsResult.value : [];

        combined = [
          ...combined,
          ...stories.map((item) => makeItem("Personal Story", item, "/admin/dashboard/personal-stories", "/personal-stories")),
          ...podcasts.map((item) => makeItem("Podcast", item, "/admin/dashboard/podcasts", "/podcasts")),
          ...webinars.map((item) => makeItem("Webinar", item, "/admin/dashboard/webinars", "/webinars")),
        ];
      }

      combined.sort((a, b) => {
        const first = new Date(a.updatedAt || a.createdAt || 0).getTime();
        const second = new Date(b.updatedAt || b.createdAt || 0).getTime();
        return second - first;
      });

      setPosts(combined);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while loading content."
      );
    } finally {
      setLoading(false);
    }
  }, [role]);

  useEffect(() => {
    void loadPosts();
  }, [loadPosts]);

  useEffect(() => {
    fetch("/api/admin/verify", {
      credentials: "include",
      cache: "no-store",
    })
      .then((response) => response.json())
      .then((data) => {
        if (
          data?.authenticated &&
          ["administrator", "editor", "author"].includes(data?.admin?.role)
        ) {
          setRole(data.admin.role);
        }
      })
      .catch(() => {});
  }, []);

  const handleDelete = async (post: ContentItem) => {
    if (post.type !== "Article") return;

    const permanent = post.status === "trash";
    const confirmed = window.confirm(
      permanent
        ? `Permanently delete "${post.title}"? This cannot be undone.`
        : `Move "${post.title}" to Trash? You can restore it later.`
    );

    if (!confirmed) return;
    setDeletingId(post.key);

    try {
      const url = `/api/admin/posts?id=${encodeURIComponent(post.id)}${permanent ? "&permanent=1" : ""}`;
      const response = await fetch(url, {
        method: "DELETE",
        credentials: "include",
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to update this article.");
      }

      if (permanent) {
        setPosts((current) => current.filter((item) => item.key !== post.key));
        window.alert("Article permanently deleted.");
      } else {
        setPosts((current) => current.map((item) =>
          item.key === post.key
            ? {
                ...item,
                status: "trash",
                statusLabel: "Trash",
                updatedAt: new Date().toISOString(),
              }
            : item
        ));
        window.alert("Article moved to Trash.");
      }
    } catch (err) {
      window.alert(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setDeletingId(null);
    }
  };

  const handleRestore = async (post: ContentItem) => {
    if (post.type !== "Article" || post.status !== "trash") return;

    setDeletingId(post.key);

    try {
      const response = await fetch("/api/admin/posts", {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: post.id, action: "restore" }),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to restore this article.");
      }

      await loadPosts();
      window.alert("Article restored successfully.");
    } catch (err) {
      window.alert(err instanceof Error ? err.message : "Unable to restore this article.");
    } finally {
      setDeletingId(null);
    }
  };

  const allCount = posts.filter((post) => post.status !== "trash").length;
  const publishedCount = posts.filter((post) => post.status === "published").length;
  const pendingCount = posts.filter((post) => post.status === "pending").length;
  const draftCount = posts.filter((post) => post.status === "draft").length;
  const trashCount = posts.filter((post) => post.status === "trash").length;

  const filteredPosts = useMemo(() => {
    const query = search.trim().toLowerCase();

    return posts.filter((post) => {
      const matchesFilter =
        filter === "all"
          ? post.status !== "trash"
          : post.status === filter;

      const matchesSearch =
        !query ||
        post.title.toLowerCase().includes(query) ||
        post.slug.toLowerCase().includes(query) ||
        post.category.toLowerCase().includes(query) ||
        post.type.toLowerCase().includes(query);

      return matchesFilter && matchesSearch;
    });
  }, [posts, search, filter]);

  const filters: { label: string; value: Filter; count: number }[] = [
    { label: "All Posts", value: "all", count: allCount },
    { label: "Published", value: "published", count: publishedCount },
    { label: "Drafts", value: "draft", count: draftCount },
    { label: "Trash", value: "trash", count: trashCount },
  ];

  const renderActions = (post: ContentItem) => (
    <div className="flex flex-wrap items-center justify-end gap-2">
      {post.type === "Article" ? (
        <>
          <a
            href={`/admin/dashboard/posts/${encodeURIComponent(post.id)}/edit`}
            className="rounded-lg border border-[#dce4dc] bg-white px-3 py-2 text-xs font-bold text-[#263d32] transition hover:border-[#829b89] hover:bg-[#f0f5ef]"
          >
            Edit
          </a>

          {role !== "author" && (
            <>
              {post.status === "trash" && (
                <button type="button" onClick={() => void handleRestore(post)} disabled={deletingId === post.key} className="rounded-lg border border-[#b9d2c1] bg-[#e3ede7] px-3 py-2 text-xs font-bold text-[#154c39] transition hover:bg-[#d5e5da] disabled:opacity-50">
                  Restore
                </button>
              )}
<button
              type="button"
              onClick={() => void handleDelete(post)}
              disabled={deletingId === post.key}
              className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-bold text-red-700 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {deletingId === post.key ? "Working..." : post.status === "trash" ? "Delete permanently" : "Move to Trash"}
            </button>
            </>
          )}
        </>
      ) : (
        <a
          href={post.manageHref}
          className="rounded-lg border border-[#dce4dc] bg-white px-3 py-2 text-xs font-bold text-[#263d32] transition hover:border-[#829b89] hover:bg-[#f0f5ef]"
        >
          Manage
        </a>
      )}

      {post.status === "published" && post.publicHref && (
        <a
          href={post.publicHref}
          target="_blank"
          rel="noreferrer"
          className="rounded-lg px-3 py-2 text-xs font-bold text-[#526f5b] transition hover:bg-[#f0f5ef] hover:text-[#263d32]"
        >
          View ↗
        </a>
      )}
    </div>
  );

  return (
    <main className="min-h-screen bg-[#f6f7f3] px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.22em] text-[#829087]">
              Content Management
            </p>
            <h1 className="text-3xl font-bold tracking-tight text-[#263d32] sm:text-4xl">
              All Posts
            </h1>
            <p className="mt-2 text-sm text-[#829087]">
              Manage articles, quizzes, stories, podcasts and webinars in one place.
            </p>
          </div>

          <button
            type="button"
            onClick={() => void loadPosts()}
            disabled={loading}
            className="rounded-xl border border-[#dce4dc] bg-white px-5 py-3 text-sm font-semibold text-[#263d32] shadow-sm transition hover:border-[#829b89] hover:bg-[#f0f5ef] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Refreshing..." : "↻ Refresh Posts"}
          </button>
        </div>

        <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-[#e4e9e2] bg-white p-5 shadow-sm">
            <p className="text-sm font-medium text-[#829087]">Total Content</p>
            <p className="mt-2 text-3xl font-bold text-[#263d32]">{posts.length}</p>
          </div>

          <div className="rounded-2xl border border-[#e4e9e2] bg-white p-5 shadow-sm">
            <p className="text-sm font-medium text-[#829087]">Published</p>
            <p className="mt-2 text-3xl font-bold text-emerald-700">{publishedCount}</p>
          </div>

          <div className="rounded-2xl border border-[#e4e9e2] bg-white p-5 shadow-sm">
            <p className="text-sm font-medium text-[#829087]">Drafts</p>
            <p className="mt-2 text-3xl font-bold text-[#F4B183]">{draftCount}</p>
          </div>
        </div>

        <section className="overflow-hidden rounded-2xl border border-[#e4e9e2] bg-white shadow-sm">
          <div className="border-b border-[#edf0eb] p-5 sm:p-6">
            <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
              <div className="flex flex-wrap gap-2">
                {filters.map((item) => (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => setFilter(item.value)}
                    className={`rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                      filter === item.value
                        ? "bg-[#154c39] text-white shadow-sm"
                        : "bg-[#e3ede7] text-[#154c39] hover:bg-[#d5e5da]"
                    }`}
                  >
                    {item.label}
                    <span className="ml-2 opacity-75">{item.count}</span>
                  </button>
                ))}
              </div>

              <div className="w-full lg:max-w-sm">
                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search title, type, slug or category..."
                  className="w-full rounded-xl border border-[#dfe6de] bg-[#fbfcfa] px-4 py-3 text-sm text-[#263d32] outline-none transition placeholder:text-[#a0aaa1] focus:border-[#829b89] focus:ring-2 focus:ring-[#829b89]/15"
                />
              </div>
            </div>
          </div>

          {loading ? (
            <div className="flex min-h-64 flex-col items-center justify-center gap-3 p-8">
              <div className="h-9 w-9 animate-spin rounded-full border-4 border-[#e4e9e2] border-t-[#263d32]" />
              <p className="text-sm text-[#829087]">Loading all content...</p>
            </div>
          ) : error ? (
            <div className="p-8 text-center">
              <p className="font-semibold text-red-700">Could not load content</p>
              <p className="mt-2 text-sm text-[#829087]">{error}</p>
              <button
                type="button"
                onClick={() => void loadPosts()}
                className="mt-5 rounded-xl bg-[#263d32] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#365343]"
              >
                Try Again
              </button>
            </div>
          ) : filteredPosts.length === 0 ? (
            <div className="p-12 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#f0f4ee] text-2xl">
                {posts.length === 0 ? "✎" : "⌕"}
              </div>
              <h2 className="mt-4 text-lg font-bold text-[#263d32]">
                {posts.length === 0 ? "No content found" : "No matching content"}
              </h2>
              <p className="mt-2 text-sm text-[#829087]">
                {posts.length === 0
                  ? "Your content will appear here once available."
                  : "Try changing your search or selected filter."}
              </p>
            </div>
          ) : (
            <>
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full text-left">
                  <thead className="bg-[#f8faf7]">
                    <tr className="border-b border-[#edf0eb] text-xs uppercase tracking-wider text-[#829087]">
                      <th className="px-6 py-4 font-semibold">Content</th>
                      <th className="px-5 py-4 font-semibold">Type</th>
                      <th className="px-5 py-4 font-semibold">Category</th>
                      <th className="px-5 py-4 font-semibold">Status</th>
                      <th className="px-5 py-4 font-semibold">Last Updated</th>
                      <th className="px-5 py-4 text-right font-semibold">Action</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-[#edf0eb]">
                    {filteredPosts.map((post) => (
                      <tr key={post.key} className="transition hover:bg-[#fbfcfa]">
                        <td className="max-w-md px-6 py-5">
                          <div className="flex items-center gap-4">
                            {post.imageUrl ? (
                              <img
                                src={post.imageUrl}
                                alt={post.imageAlt}
                                className="h-14 w-16 shrink-0 rounded-xl border border-[#edf0eb] object-cover"
                              />
                            ) : (
                              <div className="flex h-14 w-16 shrink-0 items-center justify-center rounded-xl bg-[#edf2eb] text-xl text-[#829087]">
                                ✎
                              </div>
                            )}
                            <div className="min-w-0">
                              <p className="truncate font-semibold text-[#263d32]">
                                {post.title}
                              </p>
                              <p className="mt-1 truncate text-xs text-[#9aa49b]">
                                {post.slug ? `/${post.slug}` : "No slug"}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-5">
                          <span className="inline-flex rounded-lg bg-[#edf2eb] px-3 py-1.5 text-xs font-bold text-[#526f5b]">
                            {post.type}
                          </span>
                        </td>

                        <td className="px-5 py-5 text-sm text-[#718076]">
                          {post.category || "Uncategorized"}
                        </td>

                        <td className="px-5 py-5">
                          <span className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${
                            post.status === "published"
                              ? "bg-emerald-50 text-emerald-700"
                              : post.status === "pending"
                                ? "bg-blue-50 text-blue-700"
                                : "bg-amber-50 text-[#F4B183]"
                          }`}>
                            {post.statusLabel}
                          </span>
                        </td>

                        <td className="whitespace-nowrap px-5 py-5 text-sm text-[#829087]">
                          {formatDate(post.updatedAt || post.createdAt)}
                        </td>

                        <td className="px-5 py-5">
                          {renderActions(post)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="divide-y divide-[#edf0eb] md:hidden">
                {filteredPosts.map((post) => (
                  <article key={post.key} className="p-5">
                    <div className="flex gap-4">
                      {post.imageUrl ? (
                        <img
                          src={post.imageUrl}
                          alt={post.imageAlt}
                          className="h-20 w-20 shrink-0 rounded-xl object-cover"
                        />
                      ) : (
                        <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-xl bg-[#edf2eb] text-xl text-[#829087]">
                          ✎
                        </div>
                      )}

                      <div className="min-w-0 flex-1">
                        <h2 className="font-semibold text-[#263d32]">{post.title}</h2>
                        <p className="mt-1 text-xs text-[#829087]">
                          {post.type} · {post.category || "Uncategorized"}
                        </p>
                        <span className={`mt-2 inline-flex rounded-full px-3 py-1 text-xs font-bold ${
                          post.status === "published"
                            ? "bg-emerald-50 text-emerald-700"
                            : post.status === "pending"
                              ? "bg-blue-50 text-blue-700"
                              : "bg-amber-50 text-[#F4B183]"
                        }`}>
                          {post.statusLabel}
                        </span>
                      </div>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                      <span className="text-xs text-[#829087]">
                        Updated: {formatDate(post.updatedAt || post.createdAt)}
                      </span>
                      {renderActions(post)}
                    </div>
                  </article>
                ))}
              </div>
            </>
          )}

          {!loading && !error && filteredPosts.length > 0 && (
            <div className="border-t border-[#edf0eb] bg-[#fbfcfa] px-5 py-4 text-xs text-[#829087] sm:px-6">
              Showing {filteredPosts.length} of {posts.length} content items
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

