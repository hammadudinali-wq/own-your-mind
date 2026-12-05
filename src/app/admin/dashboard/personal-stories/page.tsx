"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

type Story = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  authorName: string;
  authorDisplayName: string;
  authorEmail: string;
  isAnonymous: boolean;
  status: "pending" | "approved" | "rejected";
  createdAt: string | null;
  publishedAt: string | null;
};

type Tab = "pending" | "approved" | "rejected";



export default function PersonalStoriesAdminPage() {
  const [stories, setStories] = useState<Story[]>([]);
  const [activeTab, setActiveTab] = useState<Tab>("pending");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [editing, setEditing] = useState<Story | null>(null);
  const [expandedId, setExpandedId] = useState("");

  const loadStories = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/admin/personal-stories", {
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not load stories.");
      }

      setStories(Array.isArray(data.stories) ? data.stories : []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadStories();
  }, [loadStories]);

  const filteredStories = useMemo(
    () => stories.filter((story) => story.status === activeTab),
    [stories, activeTab]
  );

  const counts = useMemo(
    () => ({
      pending: stories.filter((story) => story.status === "pending").length,
      approved: stories.filter((story) => story.status === "approved").length,
      rejected: stories.filter((story) => story.status === "rejected").length,
    }),
    [stories]
  );

  async function updateStory(
    story: Story,
    action: "approve" | "reject" | "edit",
    changes?: { title: string; content: string }
  ) {
    setBusyId(story.id);
    setError("");
    setMessage("");

    try {
      const response = await fetch("/api/admin/personal-stories", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: story.id,
          action,
          ...(changes || {}),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Action failed.");
      }

      setMessage(data.message || "Story updated successfully.");
      setEditing(null);
      await loadStories();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setBusyId("");
    }
  }

  async function deleteStory(story: Story) {
    const confirmed = window.confirm(
      `Delete "${story.title}" permanently? This cannot be undone.`
    );

    if (!confirmed) return;

    setBusyId(story.id);
    setError("");
    setMessage("");

    try {
      const response = await fetch(
        `/api/admin/personal-stories?id=${encodeURIComponent(story.id)}`,
        { method: "DELETE" }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not delete story.");
      }

      setMessage("Story deleted successfully.");
      await loadStories();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setBusyId("");
    }
  }

  function formatDate(value: string | null) {
    if (!value) return "Date unavailable";

    return new Date(value).toLocaleDateString("en-US", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }

  return (
    <main className="min-h-screen bg-[#f7f5ef] px-4 py-7 text-[#22312c] sm:px-7 lg:px-10">
      <div className="mx-auto max-w-7xl">

        <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.25em] text-[#6f9a86]">
              Community management
            </p>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Personal Stories
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-[#718078]">
              Review community submissions and decide which stories are ready
              to be shared with the world.
            </p>
          </div>

          <button
            onClick={() => void loadStories()}
            disabled={loading}
            className="rounded-xl border border-[#dfe7e1] bg-white px-5 py-3 text-sm font-semibold text-[#3f6b5a] transition hover:bg-[#eaf2ec] disabled:opacity-50"
          >
            {loading ? "Refreshing..." : "↻ Refresh stories"}
          </button>
        </div>

        <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {([
            ["Pending review", counts.pending, "pending"],
            ["Published stories", counts.approved, "approved"],
            ["Rejected stories", counts.rejected, "rejected"],
          ] as const).map(([label, count, key]) => (
            <button
              key={key}
              onClick={() => setActiveTab(key)}
              className={`rounded-2xl border p-5 text-left transition ${
                activeTab === key
                  ? "border-[#6f9a86] bg-[#eaf2ec] shadow-sm"
                  : "border-[#e2e8e2] bg-white hover:border-[#b7cbbd]"
              }`}
            >
              <p className="text-sm font-medium text-[#718078]">{label}</p>
              <p className="mt-2 text-3xl font-bold">{count}</p>
            </button>
          ))}
        </div>

        {message && (
          <div className="mb-5 rounded-xl border border-[#b9d7c2] bg-[#eaf6ed] px-4 py-3 text-sm text-[#285c3b]">
            {message}
          </div>
        )}

        {error && (
          <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="mb-5 flex flex-wrap gap-2">
          {(["pending", "approved", "rejected"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`rounded-full px-5 py-2.5 text-sm font-semibold capitalize transition ${
                activeTab === tab
                  ? "bg-[#1f3d34] text-white"
                  : "border border-[#dfe7e1] bg-white text-[#64756c] hover:bg-[#eaf2ec]"
              }`}
            >
              {tab} ({counts[tab]})
            </button>
          ))}
        </div>

        {loading ? (
          <div className="rounded-2xl border border-[#e2e8e2] bg-white p-12 text-center text-sm text-[#718078]">
            Loading personal stories...
          </div>
        ) : filteredStories.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#cbd9ce] bg-white px-5 py-16 text-center">
            <div className="mb-3 text-4xl">✦</div>
            <h2 className="text-lg font-bold">No {activeTab} stories</h2>
            <p className="mt-2 text-sm text-[#718078]">
              Stories in this section will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredStories.map((story) => (
              <article
                key={story.id}
                className="overflow-hidden rounded-2xl border border-[#e2e8e2] bg-white shadow-[0_5px_25px_rgba(31,61,52,0.035)]"
              >
                <div className="p-5 sm:p-7">
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${
                        story.status === "approved"
                          ? "bg-green-50 text-green-700"
                          : story.status === "rejected"
                            ? "bg-red-50 text-red-700"
                            : "bg-amber-50 text-[#F4B183]"
                      }`}
                    >
                      {story.status}
                    </span>

                    <span className="text-xs text-[#87948c]">
                      Submitted {formatDate(story.createdAt)}
                    </span>
                  </div>

                  <h2 className="text-xl font-bold leading-snug sm:text-2xl">
                    {story.title}
                  </h2>

                  <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs text-[#718078]">
                    <span>
                      Author: {story.isAnonymous ? "Anonymous" : story.authorName}
                    </span>
                    <span>Email: {story.authorEmail}</span>
                  </div>

                  <p className="mt-5 whitespace-pre-wrap text-sm leading-7 text-[#58675f]">
                    {expandedId === story.id
                      ? story.content
                      : story.content.slice(0, 260) +
                        (story.content.length > 260 ? "..." : "")}
                  </p>

                  {story.content.length > 260 && (
                    <button
                      onClick={() =>
                        setExpandedId(
                          expandedId === story.id ? "" : story.id
                        )
                      }
                      className="mt-2 text-xs font-bold text-[#3f6b5a] hover:underline"
                    >
                      {expandedId === story.id ? "Show less" : "Read full story"}
                    </button>
                  )}

                  <div className="mt-6 flex flex-wrap gap-2 border-t border-[#edf0eb] pt-5">
                    {story.status !== "approved" && (
                      <button
                        disabled={busyId === story.id}
                        onClick={() => void updateStory(story, "approve")}
                        className="rounded-xl bg-[#1f6b4b] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#18583d] disabled:opacity-50"
                      >
                        {busyId === story.id ? "Please wait..." : " Approve & publish"}
                      </button>
                    )}

                    {story.status !== "rejected" && (
                      <button
                        disabled={busyId === story.id}
                        onClick={() => void updateStory(story, "reject")}
                        className="rounded-xl border border-[#e8d7d0] bg-white px-4 py-2.5 text-xs font-bold text-[#a15c4c] transition hover:bg-[#fff5f2] disabled:opacity-50"
                      >
                        Reject
                      </button>
                    )}

                    <button
                      disabled={busyId === story.id}
                      onClick={() => setEditing(story)}
                      className="rounded-xl border border-[#dfe7e1] bg-white px-4 py-2.5 text-xs font-bold text-[#3f6b5a] transition hover:bg-[#eaf2ec] disabled:opacity-50"
                    >
                      Edit story
                    </button>

                    <button
                      disabled={busyId === story.id}
                      onClick={() => void deleteStory(story)}
                      className="rounded-xl border border-[#f0d8d8] bg-white px-4 py-2.5 text-xs font-bold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                    >
                      Delete
                    </button>

                    {story.status === "approved" && story.slug && (
                      <a
                        href={`/personal-stories/${story.slug}`}
                        target="_blank"
                        rel="noreferrer"
                        className="rounded-xl border border-[#dfe7e1] px-4 py-2.5 text-xs font-bold text-[#3f6b5a] hover:bg-[#eaf2ec]"
                      >
                        View published ↗
                      </a>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#14251e]/60 p-4 backdrop-blur-sm">
          <div className="my-6 w-full max-w-2xl rounded-3xl bg-[#fffefa] p-6 shadow-2xl sm:p-8">
            <div className="mb-6 flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-[#6f9a86]">
                  Story editor
                </p>
                <h2 className="mt-1 text-2xl font-bold">Edit submission</h2>
              </div>

              <button
                onClick={() => setEditing(null)}
                className="rounded-full bg-[#eaf2ec] px-3 py-2 text-lg text-[#3f6b5a]"
                aria-label="Close editor"
              >
                ×
              </button>
            </div>

            <form
              onSubmit={(event) => {
                event.preventDefault();
                if (!editing) return;
                void updateStory(editing, "edit", {
                  title: editing.title,
                  content: editing.content,
                });
              }}
              className="space-y-5"
            >
              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Story title
                </label>
                <input
                  required
                  minLength={8}
                  maxLength={120}
                  value={editing.title}
                  onChange={(event) =>
                    setEditing({ ...editing, title: event.target.value })
                  }
                  className="w-full rounded-xl border border-[#dfe7e1] bg-white px-4 py-3 text-sm outline-none focus:border-[#6f9a86]"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Story content
                </label>
                <textarea
                  required
                  minLength={100}
                  maxLength={12000}
                  rows={12}
                  value={editing.content}
                  onChange={(event) =>
                    setEditing({ ...editing, content: event.target.value })
                  }
                  className="w-full resize-y rounded-xl border border-[#dfe7e1] bg-white px-4 py-3 text-sm leading-7 outline-none focus:border-[#6f9a86]"
                />
                <p className="mt-2 text-right text-xs text-[#87948c]">
                  {editing.content.length}/12000 characters
                </p>
              </div>

              <div className="flex flex-wrap justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="rounded-xl border border-[#dfe7e1] px-5 py-3 text-sm font-semibold text-[#64756c]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={busyId === editing.id}
                  className="rounded-xl bg-[#1f3d34] px-6 py-3 text-sm font-bold text-white hover:bg-[#315b4d] disabled:opacity-50"
                >
                  {busyId === editing.id ? "Saving..." : "Save changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}

