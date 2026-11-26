"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

type Post = {
  id: string;
  title: string;
  slug: string;
  excerpt?: string;
  category?: string;
  status: "draft" | "published";
  featuredImage?: {
    url?: string;
    altText?: string;
  } | null;
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
};

type Filter = "all" | "published" | "draft";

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

export default function PostsPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const loadPosts = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/admin/posts", {
        method: "GET",
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to load blog posts.");
      }

      setPosts(Array.isArray(data.posts) ? data.posts : []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while loading posts."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(() => loadPosts());
  }, [loadPosts]);

  const handleDelete = async (post: Post) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${post.title}"? This action cannot be undone.`
    );

    if (!confirmed) return;

    setDeletingId(post.id);

    try {
      const response = await fetch(
        `/api/admin/posts?id=${encodeURIComponent(post.id)}`,
        { method: "DELETE" }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to delete this article.");
      }

      setPosts((current) =>
        current.filter((item) => item.id !== post.id)
      );

      window.alert("Article deleted successfully.");
    } catch (err) {
      window.alert(
        err instanceof Error
          ? err.message
          : "Something went wrong while deleting the article."
      );
    } finally {
      setDeletingId(null);
    }
  };

  const publishedCount = posts.filter(
    (post) => post.status === "published"
  ).length;

  const draftCount = posts.filter(
    (post) => post.status === "draft"
  ).length;

  const filteredPosts = useMemo(() => {
    const query = search.trim().toLowerCase();

    return posts.filter((post) => {
      const matchesFilter =
        filter === "all" || post.status === filter;

      const matchesSearch =
        !query ||
        post.title?.toLowerCase().includes(query) ||
        post.slug?.toLowerCase().includes(query) ||
        post.category?.toLowerCase().includes(query);

      return matchesFilter && matchesSearch;
    });
  }, [posts, search, filter]);

  const filters: { label: string; value: Filter; count: number }[] = [
    { label: "All Posts", value: "all", count: posts.length },
    { label: "Published", value: "published", count: publishedCount },
    { label: "Drafts", value: "draft", count: draftCount },
  ];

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
              Manage and monitor all your blog articles.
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
            <p className="text-sm font-medium text-[#829087]">Total Posts</p>
            <p className="mt-2 text-3xl font-bold text-[#263d32]">
              {posts.length}
            </p>
          </div>

          <div className="rounded-2xl border border-[#e4e9e2] bg-white p-5 shadow-sm">
            <p className="text-sm font-medium text-[#829087]">Published</p>
            <p className="mt-2 text-3xl font-bold text-emerald-700">
              {publishedCount}
            </p>
          </div>

          <div className="rounded-2xl border border-[#e4e9e2] bg-white p-5 shadow-sm">
            <p className="text-sm font-medium text-[#829087]">Drafts</p>
            <p className="mt-2 text-3xl font-bold text-amber-600">
              {draftCount}
            </p>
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
                        ? "bg-[#263d32] text-white shadow-sm"
                        : "bg-[#f4f6f2] text-[#718076] hover:bg-[#eaf0e8]"
                    }`}
                  >
                    {item.label}
                    <span className="ml-2 opacity-75">
                      {item.count}
                    </span>
                  </button>
                ))}
              </div>

              <div className="w-full lg:max-w-sm">
                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search by title, slug or category..."
                  className="w-full rounded-xl border border-[#dfe6de] bg-[#fbfcfa] px-4 py-3 text-sm text-[#263d32] outline-none transition placeholder:text-[#a0aaa1] focus:border-[#829b89] focus:ring-2 focus:ring-[#829b89]/15"
                />
              </div>
            </div>
          </div>

          {loading ? (
            <div className="flex min-h-64 flex-col items-center justify-center gap-3 p-8">
              <div className="h-9 w-9 animate-spin rounded-full border-4 border-[#e4e9e2] border-t-[#263d32]" />
              <p className="text-sm text-[#829087]">
                Loading your blog posts...
              </p>
            </div>
          ) : error ? (
            <div className="p-8 text-center">
              <p className="font-semibold text-red-700">
                Could not load posts
              </p>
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
                {posts.length === 0
                  ? "No posts found"
                  : "No matching posts"}
              </h2>
              <p className="mt-2 text-sm text-[#829087]">
                {posts.length === 0
                  ? "Your articles will appear here once they are available."
                  : "Try changing your search or selected filter."}
              </p>
            </div>
          ) : (
            <>
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full text-left">
                  <thead className="bg-[#f8faf7]">
                    <tr className="border-b border-[#edf0eb] text-xs uppercase tracking-wider text-[#829087]">
                      <th className="px-6 py-4 font-semibold">Article</th>
                      <th className="px-5 py-4 font-semibold">Category</th>
                      <th className="px-5 py-4 font-semibold">Status</th>
                      <th className="px-5 py-4 font-semibold">Last Updated</th>
                      <th className="px-5 py-4 text-right font-semibold">
                        Action
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-[#edf0eb]">
                    {filteredPosts.map((post) => (
                      <tr
                        key={post.id}
                        className="transition hover:bg-[#fbfcfa]"
                      >
                        <td className="max-w-md px-6 py-5">
                          <div className="flex items-center gap-4">
                            {post.featuredImage?.url ? (
                              <img
                                src={post.featuredImage.url}
                                alt={
                                  post.featuredImage.altText || post.title
                                }
                                className="h-14 w-16 shrink-0 rounded-xl border border-[#edf0eb] object-cover"
                              />
                            ) : (
                              <div className="flex h-14 w-16 shrink-0 items-center justify-center rounded-xl bg-[#edf2eb] text-xl text-[#829087]">
                                ✎
                              </div>
                            )}

                            <div className="min-w-0">
                              <p className="truncate font-semibold text-[#263d32]">
                                {post.title || "Untitled"}
                              </p>
                              <p className="mt-1 truncate text-xs text-[#9aa49b]">
                                /{post.slug}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-5 text-sm text-[#718076]">
                          {post.category || "Uncategorized"}
                        </td>

                        <td className="px-5 py-5">
                          <span
                            className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${
                              post.status === "published"
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-amber-50 text-amber-700"
                            }`}
                          >
                            {post.status === "published"
                              ? "Published"
                              : "Draft"}
                          </span>
                        </td>

                        <td className="whitespace-nowrap px-5 py-5 text-sm text-[#829087]">
                          {formatDate(post.updatedAt || post.createdAt)}
                        </td>

                        <td className="px-5 py-5">
                          <div className="flex items-center justify-end gap-2">
                            <a
                              href={`/admin/dashboard/posts/${encodeURIComponent(post.id)}/edit`}
                              className="rounded-lg border border-[#dce4dc] bg-white px-3 py-2 text-xs font-bold text-[#263d32] transition hover:border-[#829b89] hover:bg-[#f0f5ef]"
                            >
                              Edit
                            </a>

                            <button
                              type="button"
                              onClick={() => void handleDelete(post)}
                              disabled={deletingId === post.id}
                              className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-bold text-red-700 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              {deletingId === post.id ? "Deleting..." : "Delete"}
                            </button>

                            {post.status === "published" && (
                              <a
                                href={`/blogs/${encodeURIComponent(post.slug)}`}
                                target="_blank"
                                rel="noreferrer"
                                className="rounded-lg px-3 py-2 text-xs font-bold text-[#526f5b] transition hover:bg-[#f0f5ef] hover:text-[#263d32]"
                              >
                                View ↗
                              </a>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="divide-y divide-[#edf0eb] md:hidden">
                {filteredPosts.map((post) => (
                  <article key={post.id} className="p-5">
                    <div className="flex gap-4">
                      {post.featuredImage?.url ? (
                        <img
                          src={post.featuredImage.url}
                          alt={post.featuredImage.altText || post.title}
                          className="h-20 w-20 shrink-0 rounded-xl object-cover"
                        />
                      ) : (
                        <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-xl bg-[#edf2eb] text-xl text-[#829087]">
                          ✎
                        </div>
                      )}

                      <div className="min-w-0 flex-1">
                        <h2 className="font-semibold text-[#263d32]">
                          {post.title || "Untitled"}
                        </h2>
                        <p className="mt-1 text-xs text-[#829087]">
                          {post.category || "Uncategorized"}
                        </p>
                        <span
                          className={`mt-2 inline-flex rounded-full px-3 py-1 text-xs font-bold ${
                            post.status === "published"
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-amber-50 text-amber-700"
                          }`}
                        >
                          {post.status === "published" ? "Published" : "Draft"}
                        </span>
                      </div>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                      <span className="text-xs text-[#829087]">
                        Updated: {formatDate(post.updatedAt || post.createdAt)}
                      </span>

                      <div className="flex flex-wrap items-center gap-2">
                        <a
                          href={`/admin/dashboard/posts/${encodeURIComponent(post.id)}/edit`}
                          className="rounded-lg border border-[#dce4dc] bg-white px-3 py-2 text-xs font-bold text-[#263d32] transition hover:bg-[#f0f5ef]"
                        >
                          Edit
                        </a>

                        <button
                          type="button"
                          onClick={() => void handleDelete(post)}
                          disabled={deletingId === post.id}
                          className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-bold text-red-700 transition hover:bg-red-100 disabled:opacity-50"
                        >
                          {deletingId === post.id ? "Deleting..." : "Delete"}
                        </button>

                        {post.status === "published" && (
                          <a
                            href={`/blogs/${encodeURIComponent(post.slug)}`}
                            target="_blank"
                            rel="noreferrer"
                            className="rounded-lg px-3 py-2 text-xs font-bold text-[#526f5b] hover:bg-[#f0f5ef]"
                          >
                            View ↗
                          </a>
                        )}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </>
          )}

          {!loading && !error && filteredPosts.length > 0 && (
            <div className="border-t border-[#edf0eb] bg-[#fbfcfa] px-5 py-4 text-xs text-[#829087] sm:px-6">
              Showing {filteredPosts.length} of {posts.length} posts
            </div>
          )}
        </section>
      </div>
    </main>
  );
}


