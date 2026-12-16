"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";

type Category = {
  id?: string;
  name?: string;
  slug?: string;
};

type Post = {
  id?: string;
  title?: string;
  slug?: string;
  status?: string;
  category?: string;
  categoryId?: string;
  categorySlug?: string;
  excerpt?: string;
  updatedAt?: string | number | { seconds?: number };
  publishedAt?: string | number | { seconds?: number };
};

const CATEGORY_NAMES: Record<string, string> = {
  anxiety: "Anxiety",
  symptoms: "Symptoms",
  treatments: "Treatments",
  therapy: "Therapy",
};

function normalize(value: unknown) {
  return String(value ?? "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function getDate(value: Post["updatedAt"]) {
  if (!value) return "—";

  try {
    const timestamp: string | number =
      typeof value === "object" && value !== null && "seconds" in value
        ? (value.seconds ?? 0) * 1000
        : (value as string | number);

    const date = new Date(timestamp);

    return Number.isNaN(date.getTime())
      ? "—"
      : date.toLocaleDateString();
  } catch {
    return "—";
  }
}

export default function CategoryPostsPage() {
  const params = useParams<{ slug: string }>();
  const categorySlug = normalize(params.slug);
  const categoryName = CATEGORY_NAMES[categorySlug] ?? "Category";

  const [posts, setPosts] = useState<Post[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadPosts = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [postsResponse, categoriesResponse] = await Promise.all([
        fetch("/api/admin/posts", {
          cache: "no-store",
          credentials: "same-origin",
        }),
        fetch("/api/admin/categories", {
          cache: "no-store",
          credentials: "same-origin",
        }),
      ]);

      if (!postsResponse.ok) {
        throw new Error("Unable to load posts. Please check your admin session.");
      }

      const postsData = await postsResponse.json();
      const categoriesData = categoriesResponse.ok
        ? await categoriesResponse.json()
        : {};

      setPosts(
        Array.isArray(postsData)
          ? postsData
          : Array.isArray(postsData.posts)
            ? postsData.posts
            : []
      );

      setCategories(
        Array.isArray(categoriesData.categories)
          ? categoriesData.categories
          : []
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Posts load karne mein error."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadPosts();
  }, [loadPosts]);

  const category = categories.find(
    (item) => normalize(item.slug) === categorySlug
  );

  const categoryPosts = useMemo(() => {
    return posts.filter((post) => {
      const postCategory = normalize(post.category);
      const postSlug = normalize(post.categorySlug);
      const postCategoryId = String(post.categoryId ?? "");

      const matchesCategory =
        Boolean(category?.id && postCategoryId === category.id) ||
        postSlug === categorySlug ||
        postCategory === normalize(categoryName);

      const matchesSearch =
        !search ||
        String(post.title ?? "").toLowerCase().includes(search.toLowerCase()) ||
        String(post.slug ?? "").toLowerCase().includes(search.toLowerCase());

      const matchesStatus =
        status === "all" ||
        normalize(post.status) === normalize(status);

      return matchesCategory && matchesSearch && matchesStatus;
    });
  }, [posts, categorySlug, categoryName, category, search, status]);

  if (!CATEGORY_NAMES[categorySlug]) {
    return (
      <main className="min-h-screen bg-[#f7f5ef] p-8 text-[#22312c]">
        <h1 className="text-2xl font-semibold">Category not found</h1>
        <Link
          href="/admin/dashboard/posts"
          className="mt-4 inline-block text-[#3f6b5a] underline"
        >
          Back to All Posts
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f7f5ef] p-5 text-[#22312c] md:p-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#6f9a86]">
              OWN YOUR MIND / CONTENT MANAGEMENT
            </p>
            <h1 className="font-serif text-3xl font-semibold text-[#1f3d34] md:text-4xl">
              {categoryName}
            </h1>
            <p className="mt-2 text-sm text-[#5d6d66]">
              Manage and organize {categoryName.toLowerCase()} articles.
            </p>
          </div>

          <Link
            href={`/admin/dashboard/posts/new?category=${categorySlug}`}
            className="inline-flex items-center justify-center rounded-lg bg-[#1f3d34] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#3f6b5a]"
          >
            + Create Article
          </Link>
        </div>

        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-[#dfe7e1] bg-white p-5">
            <p className="text-sm text-[#5d6d66]">Total Articles</p>
            <p className="mt-2 text-3xl font-semibold text-[#1f3d34]">
              {categoryPosts.length}
            </p>
          </div>

          <div className="rounded-xl border border-[#dfe7e1] bg-white p-5">
            <p className="text-sm text-[#5d6d66]">Published</p>
            <p className="mt-2 text-3xl font-semibold text-[#3f6b5a]">
              {categoryPosts.filter(
                (post) => normalize(post.status) === "published"
              ).length}
            </p>
          </div>

          <div className="rounded-xl border border-[#dfe7e1] bg-white p-5">
            <p className="text-sm text-[#5d6d66]">Drafts</p>
            <p className="mt-2 text-3xl font-semibold text-[#b9825a]">
              {categoryPosts.filter(
                (post) => normalize(post.status) === "draft"
              ).length}
            </p>
          </div>
        </div>

        <section className="overflow-hidden rounded-xl border border-[#dfe7e1] bg-white">
          <div className="flex flex-col gap-3 border-b border-[#dfe7e1] p-5 md:flex-row">
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search articles..."
              className="min-w-0 flex-1 rounded-lg border border-[#dfe7e1] bg-[#f7f5ef] px-4 py-3 text-sm outline-none focus:border-[#6f9a86]"
            />

            <select
              value={status}
              onChange={(event) => setStatus(event.target.value)}
              className="rounded-lg border border-[#dfe7e1] bg-[#f7f5ef] px-4 py-3 text-sm outline-none focus:border-[#6f9a86]"
            >
              <option value="all">All Statuses</option>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
              <option value="archived">Archived</option>
            </select>

            <button
              type="button"
              onClick={() => void loadPosts()}
              className="rounded-lg border border-[#dfe7e1] px-4 py-3 text-sm font-medium text-[#3f6b5a] hover:bg-[#eaf2ec]"
            >
              Refresh
            </button>
          </div>

          {error && (
            <div className="m-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              {error}
            </div>
          )}

          {loading ? (
            <div className="p-12 text-center text-sm text-[#5d6d66]">
              Loading {categoryName} articles...
            </div>
          ) : categoryPosts.length === 0 ? (
            <div className="p-12 text-center">
              <h2 className="font-serif text-xl text-[#1f3d34]">
                No articles found
              </h2>
              <p className="mt-2 text-sm text-[#5d6d66]">
                No matching articles found in this category.
              </p>
              <Link
                href={`/admin/dashboard/posts/new?category=${categorySlug}`}
                className="mt-5 inline-flex rounded-lg bg-[#1f3d34] px-5 py-3 text-sm font-semibold text-white"
              >
                Create First Article
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[650px] text-left">
                <thead className="bg-[#eaf2ec] text-xs uppercase tracking-wider text-[#3f6b5a]">
                  <tr>
                    <th className="px-5 py-4">Article</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Last Updated</th>
                    <th className="px-5 py-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#dfe7e1]">
                  {categoryPosts.map((post, index) => (
                    <tr
                      key={post.id ?? post.slug ?? index}
                      className="transition hover:bg-[#f7f5ef]"
                    >
                      <td className="px-5 py-4">
                        <p className="font-medium text-[#22312c]">
                          {post.title || "Untitled Article"}
                        </p>
                        <p className="mt-1 text-xs text-[#87958e]">
                          {post.slug || "No slug"}
                        </p>
                      </td>
                      <td className="px-5 py-4">
                        <span className="inline-flex rounded-full bg-[#eaf2ec] px-3 py-1 text-xs font-semibold capitalize text-[#3f6b5a]">
                          {post.status || "Unknown"}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-sm text-[#5d6d66]">
                        {getDate(post.updatedAt ?? post.publishedAt)}
                      </td>
                      <td className="px-5 py-4 text-right">
                        {post.id ? (
                          <Link
                            href={`/admin/dashboard/posts/${encodeURIComponent(post.id)}/edit`}
                            className="inline-flex rounded-lg border border-[#dfe7e1] px-4 py-2 text-sm font-semibold text-[#3f6b5a] hover:bg-[#eaf2ec]"
                          >
                            Edit Article
                          </Link>
                        ) : (
                          <span className="text-xs text-[#87958e]">
                            Edit unavailable
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <div className="mt-6">
          <Link
            href="/admin/dashboard/posts"
            className="text-sm font-medium text-[#3f6b5a] hover:underline"
          >
            ← Back to All Posts
          </Link>
        </div>
      </div>
    </main>
  );
}




