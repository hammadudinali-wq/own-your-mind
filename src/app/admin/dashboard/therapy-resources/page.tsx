"use client";

import { useCallback, useEffect, useState } from "react";

type BlogPost = {
  id: string;
  title: string;
  slug: string;
  status: string;
  category?: string;
};

type Resource = {
  id: string;
  postId: string;
  title: string;
  slug: string;
  excerpt: string;
  tag: string;
  order: number;
  isActive: boolean;
  status: string;
};

const TAGS = ["Teens", "Somatic", "Therapy", "Counseling", "Grief", "Guide"];

export default function TherapyResourcesPage() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [resources, setResources] = useState<Resource[]>([]);
  const [selectedPost, setSelectedPost] = useState("");
  const [selectedTag, setSelectedTag] = useState("Guide");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [postsResponse, resourcesResponse] = await Promise.all([
        fetch("/api/admin/posts", { cache: "no-store" }),
        fetch("/api/admin/therapy-resources", { cache: "no-store" }),
      ]);

      const postsResult = await postsResponse.json();
      const resourcesResult = await resourcesResponse.json();

      if (!postsResponse.ok) {
        throw new Error(postsResult.message || "Unable to load blog posts.");
      }

      if (!resourcesResponse.ok || !resourcesResult.success) {
        throw new Error(resourcesResult.message || "Unable to load resources.");
      }

      const allPosts = Array.isArray(postsResult.posts)
        ? postsResult.posts
        : [];

      setPosts(
        allPosts.filter(
          (post: BlogPost) =>
            post.status === "published" && post.id && post.title
        )
      );

      setResources(
        Array.isArray(resourcesResult.resources)
          ? resourcesResult.resources
          : []
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(() => loadData());
  }, [loadData]);

  async function addResource() {
    if (!selectedPost) {
      setError("Please select a published blog post.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const response = await fetch("/api/admin/therapy-resources", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          postId: selectedPost,
          tag: selectedTag,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to add resource.");
      }

      setSelectedPost("");
      setMessage("Resource successfully added.");
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to add resource.");
    } finally {
      setSaving(false);
    }
  }

  async function updateResource(
    resource: Resource,
    updates: { isActive?: boolean; tag?: string }
  ) {
    try {
      setBusyId(resource.postId);
      setError("");
      setMessage("");

      const response = await fetch("/api/admin/therapy-resources", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          postId: resource.postId,
          ...updates,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to update resource.");
      }

      setMessage("Resource updated successfully.");
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to update resource.");
    } finally {
      setBusyId("");
    }
  }

  async function removeResource(resource: Resource) {
    const confirmed = window.confirm(
      "Remove this post from Therapy Resources? The original blog post will not be deleted."
    );

    if (!confirmed) return;

    try {
      setBusyId(resource.postId);
      setError("");
      setMessage("");

      const response = await fetch(
        `/api/admin/therapy-resources?postId=${encodeURIComponent(resource.postId)}`,
        { method: "DELETE" }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to remove resource.");
      }

      setMessage("Resource removed. Original blog post is safe.");
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to remove resource.");
    } finally {
      setBusyId("");
    }
  }

  const availablePosts = posts.filter(
    (post) => !resources.some((resource) => resource.postId === post.id)
  );

  return (
    <main className="min-h-screen bg-[#f6f7f3] p-5 sm:p-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#789482]">
            Homepage Content
          </p>
          <h1 className="mt-2 text-3xl font-bold text-[#263d32] sm:text-4xl">
            Therapy Resources
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-[#829087]">
            Choose published blog posts to feature in the Therapy Resources
            section on your homepage. Manage their categories and visibility
            without changing the original articles.
          </p>
        </div>

        {error && (
          <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {message && (
          <div className="mb-5 rounded-xl border border-[#c9dfd0] bg-[#edf6ef] px-4 py-3 text-sm text-[#315d43]">
            {message}
          </div>
        )}

        <section className="mb-8 rounded-3xl border border-[#e5e9e2] bg-white p-5 shadow-sm sm:p-7">
          <div className="mb-5">
            <h2 className="text-xl font-bold text-[#263d32]">
              Add a Resource
            </h2>
            <p className="mt-1 text-sm text-[#829087]">
              Only published blog posts are available for selection.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-[1fr_190px_auto]">
            <select
              value={selectedPost}
              onChange={(event) => setSelectedPost(event.target.value)}
              className="min-h-12 w-full rounded-xl border border-[#dfe6df] bg-[#fbfcfa] px-4 text-sm text-[#263d32] outline-none focus:border-[#789482]"
            >
              <option value="">Select a published blog post</option>
              {availablePosts.map((post) => (
                <option key={post.id} value={post.id}>
                  {post.title}
                </option>
              ))}
            </select>

            <select
              value={selectedTag}
              onChange={(event) => setSelectedTag(event.target.value)}
              className="min-h-12 rounded-xl border border-[#dfe6df] bg-[#fbfcfa] px-4 text-sm text-[#263d32] outline-none focus:border-[#789482]"
            >
              {TAGS.map((tag) => (
                <option key={tag} value={tag}>
                  {tag}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={addResource}
              disabled={saving || !selectedPost}
              className="min-h-12 rounded-xl bg-[#315d43] px-6 text-sm font-bold text-white transition hover:bg-[#263d32] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving ? "Adding..." : "Add Resource"}
            </button>
          </div>

          {!loading && availablePosts.length === 0 && (
            <p className="mt-4 text-xs text-[#829087]">
              All available published posts have already been added, or no
              published posts are available.
            </p>
          )}
        </section>

        <section className="rounded-3xl border border-[#e5e9e2] bg-white p-5 shadow-sm sm:p-7">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-[#263d32]">
                Selected Resources
              </h2>
              <p className="mt-1 text-sm text-[#829087]">
                {resources.length} resource{resources.length === 1 ? "" : "s"} selected
              </p>
            </div>

            <button
              type="button"
              onClick={() => void loadData()}
              className="rounded-xl border border-[#dfe6df] px-4 py-2.5 text-sm font-semibold text-[#315d43] transition hover:bg-[#f4f7f2]"
            >
              Refresh
            </button>
          </div>

          {loading ? (
            <div className="py-14 text-center text-sm text-[#829087]">
              Loading resources...
            </div>
          ) : resources.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#d7e0d6] px-5 py-14 text-center">
              <h3 className="font-semibold text-[#263d32]">
                No resources selected yet
              </h3>
              <p className="mt-2 text-sm text-[#829087]">
                Select a published blog post above to get started.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {resources.map((resource) => (
                <article
                  key={resource.postId}
                  className="flex flex-col gap-4 rounded-2xl border border-[#e8ece6] p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0 flex-1">
                    <div className="mb-2 flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-[#edf4ed] px-3 py-1 text-[11px] font-bold text-[#456b51]">
                        {resource.tag}
                      </span>
                      <span
                        className={`rounded-full px-3 py-1 text-[11px] font-bold ${
                          resource.isActive
                            ? "bg-[#edf6ef] text-[#34704a]"
                            : "bg-[#f1f1ef] text-[#777d76]"
                        }`}
                      >
                        {resource.isActive ? "Visible on homepage" : "Hidden"}
                      </span>
                    </div>

                    <h3 className="font-semibold leading-snug text-[#263d32]">
                      {resource.title}
                    </h3>
                    <p className="mt-1 truncate text-xs text-[#829087]">
                      /blogs/{resource.slug}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={resource.tag}
                      disabled={busyId === resource.postId}
                      onChange={(event) =>
                        void updateResource(resource, { tag: event.target.value })
                      }
                      className="rounded-lg border border-[#dfe6df] bg-white px-3 py-2 text-xs text-[#315d43] outline-none"
                    >
                      {TAGS.map((tag) => (
                        <option key={tag} value={tag}>
                          {tag}
                        </option>
                      ))}
                      {!TAGS.includes(resource.tag) && (
                        <option value={resource.tag}>{resource.tag}</option>
                      )}
                    </select>

                    <button
                      type="button"
                      disabled={busyId === resource.postId}
                      onClick={() =>
                        void updateResource(resource, {
                          isActive: !resource.isActive,
                        })
                      }
                      className="rounded-lg border border-[#dfe6df] px-3 py-2 text-xs font-semibold text-[#315d43] hover:bg-[#f4f7f2] disabled:opacity-50"
                    >
                      {resource.isActive ? "Hide" : "Show"}
                    </button>

                    <button
                      type="button"
                      disabled={busyId === resource.postId}
                      onClick={() => void removeResource(resource)}
                      className="rounded-lg border border-red-100 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
                    >
                      Remove
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

