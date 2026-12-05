"use client";


import NextImage from "next/image";import { useCallback, useEffect, useState } from "react";

type Webinar = {
  id: string;
  title: string;
  slug: string;
  description: string;
  speaker: string;
  category: string;
  status: "draft" | "published";
  coverImageUrl: string;
  platform: "youtube" | "zoom" | "recording" | "other";
  eventUrl: string;
  webinarDate: string;
  createdAt: number;
  updatedAt: number;
};

type Draft = Omit<Webinar, "id" | "createdAt" | "updatedAt">;

const API = "/api/admin/webinars";

const emptyDraft = (): Draft => ({
  title: "",
  slug: "",
  description: "",
  speaker: "",
  category: "Mental Wellness",
  status: "draft",
  coverImageUrl: "",
  platform: "youtube",
  eventUrl: "",
  webinarDate: new Date().toISOString().slice(0, 10),
});

async function apiRequest(url: string, options?: RequestInit) {
  const response = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || "Something went wrong.");
  }

  return data;
}

async function uploadCover(file: File): Promise<string> {
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const uploadPreset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

  if (!cloudName || !uploadPreset) {
    throw new Error("Cloudinary environment variables are missing.");
  }

  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_preset", uploadPreset);
  formData.append("folder", "own-your-mind/webinars");

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
    { method: "POST", body: formData }
  );

  const result = await response.json();

  if (!response.ok || !result.secure_url) {
    throw new Error(
      result.error?.message || "Thumbnail upload failed. Check Cloudinary preset."
    );
  }

  return result.secure_url as string;
}

function makeSlug(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function formatDate(value: string) {
  if (!value) return "Date not set";

  return new Date(`${value}T00:00:00`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function WebinarsAdminPage() {
  const [webinars, setWebinars] = useState<Webinar[]>([]);
  const [draft, setDraft] = useState<Draft>(emptyDraft());
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "published" | "draft">("all");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadWebinars = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const data = await apiRequest(API);
      setWebinars(data.webinars || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load webinars.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadWebinars();
  }, [loadWebinars]);

  function updateDraft<K extends keyof Draft>(key: K, value: Draft[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  function openNew() {
    setEditingId(null);
    setDraft(emptyDraft());
    setError("");
    setSuccess("");
    setEditorOpen(true);
  }

  function openEdit(webinar: Webinar) {
    setEditingId(webinar.id);
    setDraft({
      title: webinar.title,
      slug: webinar.slug,
      description: webinar.description,
      speaker: webinar.speaker,
      category: webinar.category,
      status: webinar.status,
      coverImageUrl: webinar.coverImageUrl,
      platform: webinar.platform,
      eventUrl: webinar.eventUrl,
      webinarDate: webinar.webinarDate,
    });
    setError("");
    setSuccess("");
    setEditorOpen(true);
  }

  async function handleThumbnail(file?: File) {
    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Thumbnail must be JPG, PNG or WebP.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Thumbnail must be 5 MB or less.");
      return;
    }

    setUploading(true);
    setError("");

    try {
      const url = await uploadCover(file);
      updateDraft("coverImageUrl", url);
      setSuccess("Thumbnail uploaded successfully.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  }

  async function handleSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const payload = {
        ...draft,
        slug: makeSlug(draft.slug || draft.title),
        ...(editingId ? { id: editingId } : {}),
      };

      await apiRequest(API, {
        method: editingId ? "PATCH" : "POST",
        body: JSON.stringify(payload),
      });

      setSuccess(editingId ? "Webinar updated successfully." : "Webinar created successfully.");
      setEditorOpen(false);
      setEditingId(null);
      setDraft(emptyDraft());
      await loadWebinars();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save webinar.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(webinar: Webinar) {
    const confirmed = window.confirm(
      `Delete "${webinar.title}"? This action cannot be undone.`
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      await apiRequest(`${API}?id=${encodeURIComponent(webinar.id)}`, { method: "DELETE" });

      setSuccess("Webinar deleted successfully.");
      await loadWebinars();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete webinar.");
    }
  }

  const visibleWebinars = webinars.filter((webinar) => {
    const matchesFilter = filter === "all" || webinar.status === filter;
    const query = search.toLowerCase();

    const matchesSearch =
      webinar.title.toLowerCase().includes(query) ||
      webinar.speaker.toLowerCase().includes(query) ||
      webinar.category.toLowerCase().includes(query);

    return matchesFilter && matchesSearch;
  });

  const publishedCount = webinars.filter((item) => item.status === "published").length;
  const draftCount = webinars.filter((item) => item.status === "draft").length;

  const inputClass =
    "w-full rounded-xl border border-[#dce3d8] bg-white px-4 py-3 text-sm text-[#24382d] outline-none transition focus:border-[#52745b] focus:ring-2 focus:ring-[#52745b]/10";

  const labelClass = "mb-2 block text-sm font-semibold text-[#344b3b]";

  return (
    <div className="min-h-screen bg-[#f7f7f1] px-4 py-7 text-[#26392e] sm:px-7 lg:px-9">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.25em] text-[#9a895e]">
              OWN YOUR MIND / CONTENT
            </p>
            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              Webinar Studio
            </h1>
            <p className="mt-2 text-sm text-[#788479]">
              Create, manage and publish your webinar sessions.
            </p>
          </div>

          <button
            onClick={openNew}
            className="rounded-xl bg-[#304d3a] px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#304d3a]/15 transition hover:-translate-y-0.5 hover:bg-[#243d2d]"
          >
            + Create Webinar
          </button>
        </div>

        <div className="mb-7 grid gap-4 sm:grid-cols-3">
          {[
            { label: "Total Webinars", value: webinars.length },
            { label: "Published", value: publishedCount },
            { label: "Drafts", value: draftCount },
          ].map((item) => (
            <div key={item.label} className="rounded-2xl border border-[#e6e8df] bg-white p-5 shadow-sm">
              <p className="text-sm text-[#829084]">{item.label}</p>
              <p className="mt-2 text-3xl font-semibold">{item.value}</p>
            </div>
          ))}
        </div>

        {error && (
          <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-5 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">
            {success}
          </div>
        )}

        {editorOpen && (
          <div className="mb-8 rounded-2xl border border-[#e2e7dd] bg-white p-5 shadow-sm sm:p-7">
            <div className="mb-6 flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-[#a18b58]">
                  WEBINAR EDITOR
                </p>
                <h2 className="mt-1 text-2xl font-semibold">
                  {editingId ? "Edit Webinar" : "Create New Webinar"}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                className="rounded-lg border border-[#e2e7dd] px-4 py-2 text-sm text-[#617164] hover:bg-[#f5f7f2]"
              >
                Close
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-5">
              <div className="grid gap-5 md:grid-cols-2">
                <div>
                  <label className={labelClass}>Webinar title *</label>
                  <input
                    required
                    className={inputClass}
                    value={draft.title}
                    onChange={(e) => updateDraft("title", e.target.value)}
                    placeholder="Understanding emotional wellness"
                  />
                </div>

                <div>
                  <label className={labelClass}>URL slug</label>
                  <input
                    className={inputClass}
                    value={draft.slug}
                    onChange={(e) => updateDraft("slug", makeSlug(e.target.value))}
                    placeholder="understanding-emotional-wellness"
                  />
                  <p className="mt-1 text-xs text-[#879287]">
                    Public URL: /webinars/your-slug
                  </p>
                </div>

                <div>
                  <label className={labelClass}>Speaker *</label>
                  <input
                    required
                    className={inputClass}
                    value={draft.speaker}
                    onChange={(e) => updateDraft("speaker", e.target.value)}
                    placeholder="Speaker name"
                  />
                </div>

                <div>
                  <label className={labelClass}>Category</label>
                  <input
                    className={inputClass}
                    value={draft.category}
                    onChange={(e) => updateDraft("category", e.target.value)}
                    placeholder="Mental Wellness"
                  />
                </div>

                <div>
                  <label className={labelClass}>Webinar date *</label>
                  <input
                    required
                    type="date"
                    className={inputClass}
                    value={draft.webinarDate}
                    onChange={(e) => updateDraft("webinarDate", e.target.value)}
                  />
                </div>

                <div>
                  <label className={labelClass}>Webinar type</label>
                  <select
                    className={inputClass}
                    value={draft.platform}
                    onChange={(e) =>
                      updateDraft("platform", e.target.value as Draft["platform"])
                    }
                  >
                    <option value="youtube">YouTube Live / Video</option>
                    <option value="zoom">Zoom Meeting</option>
                    <option value="recording">Recorded Webinar</option>
                    <option value="other">External Webinar</option>
                  </select>
                </div>
              </div>

              <div>
                <label className={labelClass}>Webinar description *</label>
                <textarea
                  required
                  rows={5}
                  className={inputClass}
                  value={draft.description}
                  onChange={(e) => updateDraft("description", e.target.value)}
                  placeholder="Write a description about this webinar..."
                />
              </div>

              <div>
                <label className={labelClass}>Webinar URL *</label>
                <input
                  required
                  type="url"
                  className={inputClass}
                  value={draft.eventUrl}
                  onChange={(e) => updateDraft("eventUrl", e.target.value)}
                  placeholder="https://..."
                />
                <p className="mt-1 text-xs text-[#879287]">
                  Add the YouTube, Zoom or recorded webinar HTTPS link.
                </p>
              </div>

              <div>
                <label className={labelClass}>Thumbnail image</label>
                <div className="flex flex-wrap items-center gap-4">
                  {draft.coverImageUrl && (
                    <NextImage
                      src={draft.coverImageUrl} width={640} height={384} unoptimized
                      alt="Webinar thumbnail preview"
                      className="h-24 w-40 rounded-xl border border-[#e5e9df] object-cover"
                    />
                  )}

                  <label className="cursor-pointer rounded-xl border border-dashed border-[#9baa99] px-5 py-4 text-sm font-medium text-[#48634d] transition hover:bg-[#f4f7f1]">
                    {uploading ? "Uploading..." : "Upload featured image"}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      disabled={uploading}
                      onChange={(e) => {
                        void handleThumbnail(e.target.files?.[0]);
                        e.currentTarget.value = "";
                      }}
                    />
                  </label>

                  {draft.coverImageUrl && (
                    <button
                      type="button"
                      onClick={() => updateDraft("coverImageUrl", "")}
                      className="text-sm text-red-600 hover:underline"
                    >
                      Remove image
                    </button>
                  )}
                </div>
                <p className="mt-2 text-xs text-[#879287]">
                  JPG, PNG or WebP. Maximum 5 MB.
                </p>
              </div>

              <div>
                <label className={labelClass}>Publication status</label>
                <select
                  className={inputClass}
                  value={draft.status}
                  onChange={(e) =>
                    updateDraft("status", e.target.value as Draft["status"])
                  }
                >
                  <option value="draft">Save as Draft</option>
                  <option value="published">Publish Webinar</option>
                </select>
              </div>

              <div className="flex flex-wrap gap-3 border-t border-[#edf0e9] pt-5">
                <button
                  type="submit"
                  disabled={saving || uploading}
                  className="rounded-xl bg-[#304d3a] px-7 py-3 font-semibold text-white transition hover:bg-[#243d2d] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving ? "Saving..." : editingId ? "Save Changes" : "Create Webinar"}
                </button>

                <button
                  type="button"
                  onClick={() => setEditorOpen(false)}
                  className="rounded-xl border border-[#dfe5db] px-6 py-3 font-medium text-[#536657] hover:bg-[#f6f7f3]"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        <div className="mb-5 flex flex-col gap-3 sm:flex-row">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search webinars..."
            className={`${inputClass} flex-1`}
          />

          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value as typeof filter)}
            className={`${inputClass} sm:w-48`}
          >
            <option value="all">All webinars</option>
            <option value="published">Published</option>
            <option value="draft">Drafts</option>
          </select>
        </div>

        {loading ? (
          <div className="rounded-2xl border border-[#e6e8df] bg-white p-12 text-center text-sm text-[#829084]">
            Loading webinars...
          </div>
        ) : visibleWebinars.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#d9e0d5] bg-white p-12 text-center">
            <h3 className="text-lg font-semibold">No webinars found</h3>
            <p className="mt-2 text-sm text-[#829084]">
              Create your first webinar to get started.
            </p>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {visibleWebinars.map((webinar) => (
              <article
                key={webinar.id}
                className="overflow-hidden rounded-2xl border border-[#e5e9df] bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
              >
                {webinar.coverImageUrl ? (
                  <NextImage
                    src={webinar.coverImageUrl} width={960} height={576} unoptimized
                    alt={webinar.title}
                    className="h-48 w-full object-cover"
                  />
                ) : (
                  <div className="flex h-48 items-center justify-center bg-[#e9eee5] text-sm text-[#738574]">
                    No thumbnail uploaded
                  </div>
                )}

                <div className="p-5">
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <span className="rounded-full bg-[#f2f4ed] px-3 py-1 text-xs font-medium text-[#637663]">
                      {webinar.category}
                    </span>
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        webinar.status === "published"
                          ? "bg-green-50 text-green-700"
                          : "bg-amber-50 text-[#F4B183]"
                      }`}
                    >
                      {webinar.status}
                    </span>
                  </div>

                  <h3 className="line-clamp-2 text-lg font-semibold">
                    {webinar.title}
                  </h3>

                  <p className="mt-2 text-sm text-[#819084]">
                    {webinar.speaker} · {formatDate(webinar.webinarDate)}
                  </p>

                  <div className="mt-5 flex gap-2 border-t border-[#edf0e9] pt-4">
                    <button
                      onClick={() => openEdit(webinar)}
                      className="flex-1 rounded-lg bg-[#edf2eb] px-3 py-2.5 text-sm font-semibold text-[#3e5b43] hover:bg-[#e1eadd]"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => void handleDelete(webinar)}
                      className="rounded-lg border border-red-100 px-4 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50"
                    >
                      Delete
                    </button>
                    {webinar.status === "published" && (
                      <a
                        href={`/webinars/${webinar.slug}`}
                        target="_blank"
                        rel="noreferrer"
                        className="rounded-lg border border-[#e2e7dd] px-4 py-2.5 text-sm font-semibold text-[#526657] hover:bg-[#f6f7f3]"
                      >
                        View
                      </a>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}



