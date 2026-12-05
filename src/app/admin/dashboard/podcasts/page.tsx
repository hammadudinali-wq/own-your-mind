"use client";

import { useCallback, useEffect, useState } from "react";

type Podcast = {
  id: string;
  title: string;
  slug: string;
  episodeNumber: number;
  description: string;
  category: string;
  status: "draft" | "published";
  coverImageUrl: string;
  audioType: "upload" | "external";
  audioUrl: string;
  audioFileName: string;
  audioFileSize: number;
  releaseDate: string;
  createdAt: number;
  updatedAt: number;
};

type Draft = {
  title: string;
  slug: string;
  episodeNumber: string;
  description: string;
  category: string;
  status: "draft" | "published";
  coverImageUrl: string;
  audioType: "upload" | "external";
  audioUrl: string;
  audioFileName: string;
  audioFileSize: number;
  releaseDate: string;
};

const API = "/api/admin/podcasts";

const emptyDraft = (): Draft => ({
  title: "",
  slug: "",
  episodeNumber: "",
  description: "",
  category: "Mental Wellness",
  status: "draft",
  coverImageUrl: "",
  audioType: "upload",
  audioUrl: "",
  audioFileName: "",
  audioFileSize: 0,
  releaseDate: new Date().toISOString().slice(0, 10),
});

async function uploadToCloudinary(
  file: File,
  resource: "image" | "video"
): Promise<string> {
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const uploadPreset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

  if (!cloudName || !uploadPreset) {
    throw new Error("Cloudinary environment variables are missing.");
  }

  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_preset", uploadPreset);
  formData.append("folder", "own-your-mind/podcasts");

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${cloudName}/${resource}/upload`,
    {
      method: "POST",
      body: formData,
    }
  );

  const result = await response.json();

  if (!response.ok || !result.secure_url) {
    throw new Error(
      result.error?.message ||
        `Cloudinary ${resource} upload failed. Check your upload preset permissions.`
    );
  }

  return result.secure_url as string;
}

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

function formatDate(value: string) {
  if (!value) return "No release date";

  return new Date(`${value}T00:00:00`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatSize(bytes: number) {
  if (!bytes) return "";
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function PodcastsAdminPage() {
  const [podcasts, setPodcasts] = useState<Podcast[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [uploadingAudio, setUploadingAudio] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "published" | "draft">("all");
  const [draft, setDraft] = useState<Draft>(emptyDraft());

  const loadPodcasts = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const data = await apiRequest(API);
      setPodcasts(data.podcasts || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load podcasts.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadPodcasts();
  }, [loadPodcasts]);

  function updateDraft<K extends keyof Draft>(key: K, value: Draft[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  function openNewEditor() {
    setEditingId(null);
    setDraft(emptyDraft());
    setError("");
    setSuccess("");
    setEditorOpen(true);
  }

  function openEditEditor(podcast: Podcast) {
    setEditingId(podcast.id);
    setDraft({
      title: podcast.title,
      slug: podcast.slug,
      episodeNumber: String(podcast.episodeNumber),
      description: podcast.description,
      category: podcast.category,
      status: podcast.status,
      coverImageUrl: podcast.coverImageUrl,
      audioType: podcast.audioType,
      audioUrl: podcast.audioUrl,
      audioFileName: podcast.audioFileName,
      audioFileSize: podcast.audioFileSize,
      releaseDate: podcast.releaseDate,
    });
    setError("");
    setSuccess("");
    setEditorOpen(true);
  }

  async function handleCoverUpload(file?: File) {
    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Cover must be JPG, PNG or WebP.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Cover image must be 5 MB or less.");
      return;
    }

    setUploadingCover(true);
    setError("");

    try {
      const url = await uploadToCloudinary(file, "image");
      updateDraft("coverImageUrl", url);
      setSuccess("Cover image uploaded successfully.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Cover upload failed.");
    } finally {
      setUploadingCover(false);
    }
  }

  async function handleAudioUpload(file?: File) {
    if (!file) return;

    if (!file.name.toLowerCase().endsWith(".mp3") || file.type !== "audio/mpeg") {
      setError("Please select a valid MP3 audio file.");
      return;
    }

    if (file.size > 100 * 1024 * 1024) {
      setError("MP3 file must be 100 MB or less.");
      return;
    }

    setUploadingAudio(true);
    setError("");

    try {
      const url = await uploadToCloudinary(file, "video");

      setDraft((current) => ({
        ...current,
        audioType: "upload",
        audioUrl: url,
        audioFileName: file.name,
        audioFileSize: file.size,
      }));

      setSuccess("Audio uploaded successfully.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Audio upload failed.");
    } finally {
      setUploadingAudio(false);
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
        episodeNumber: Number(draft.episodeNumber),
        ...(editingId ? { id: editingId } : {}),
      };

      await apiRequest(API, {
        method: editingId ? "PATCH" : "POST",
        body: JSON.stringify(payload),
      });

      setEditorOpen(false);
      setSuccess(editingId ? "Episode updated." : "Episode created.");
      await loadPodcasts();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save episode.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(podcast: Podcast) {
    const confirmed = window.confirm(
      `Delete "${podcast.title}" permanently?`
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      await apiRequest(`${API}?id=${encodeURIComponent(podcast.id)}`, {
        method: "DELETE",
      });

      setSuccess("Episode deleted.");
      await loadPodcasts();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete episode.");
    }
  }

  const filteredPodcasts = podcasts.filter((podcast) => {
    const matchesSearch =
      podcast.title.toLowerCase().includes(search.toLowerCase()) ||
      podcast.category.toLowerCase().includes(search.toLowerCase());

    const matchesFilter =
      filter === "all" || podcast.status === filter;

    return matchesSearch && matchesFilter;
  });

  const publishedCount = podcasts.filter(
    (podcast) => podcast.status === "published"
  ).length;

  const draftCount = podcasts.filter(
    (podcast) => podcast.status === "draft"
  ).length;

  return (
    <div className="min-h-screen bg-[#f7f8f4] px-4 py-6 text-[#26352c] sm:px-7 lg:px-9">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.25em] text-[#9a8050]">
              OWN YOUR MIND / CONTENT
            </p>
            <h1 className="font-serif text-3xl font-semibold tracking-tight text-[#26352c] sm:text-4xl">
              Podcast Studio
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-[#788178]">
              Create episodes, manage your audio and publish your podcast
              library.
            </p>
          </div>

          <button
            onClick={openNewEditor}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-[#304b3b] px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-[#304b3b]/10 transition hover:bg-[#233b2d]"
          >
            <span className="text-lg">+</span>
            New Episode
          </button>
        </div>

        {error && !editorOpen && (
          <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {success && !editorOpen && (
          <div className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
            {success}
          </div>
        )}

        <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-[#e8e9e1] bg-white p-5">
            <p className="text-xs font-medium text-[#899188]">Total episodes</p>
            <p className="mt-3 text-3xl font-semibold">{podcasts.length}</p>
          </div>
          <div className="rounded-2xl border border-[#e8e9e1] bg-white p-5">
            <p className="text-xs font-medium text-[#899188]">Published</p>
            <p className="mt-3 text-3xl font-semibold text-[#52785d]">
              {publishedCount}
            </p>
          </div>
          <div className="rounded-2xl border border-[#e8e9e1] bg-white p-5">
            <p className="text-xs font-medium text-[#899188]">Drafts</p>
            <p className="mt-3 text-3xl font-semibold text-[#a58b5a]">
              {draftCount}
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-[#e8e9e1] bg-white p-4 shadow-sm sm:p-6">
          <div className="mb-6 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="font-serif text-xl font-semibold">All Episodes</h2>
              <p className="mt-1 text-xs text-[#92998f]">
                Manage your published and unpublished episodes.
              </p>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search episodes..."
                className="min-w-0 rounded-full border border-[#e6e8df] bg-[#fbfcf9] px-4 py-2.5 text-sm outline-none focus:border-[#80947d] sm:w-56"
              />

              <select
                value={filter}
                onChange={(event) =>
                  setFilter(event.target.value as typeof filter)
                }
                className="rounded-full border border-[#e6e8df] bg-[#fbfcf9] px-4 py-2.5 text-sm outline-none"
              >
                <option value="all">All episodes</option>
                <option value="published">Published</option>
                <option value="draft">Drafts</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="py-20 text-center text-sm text-[#92998f]">
              Loading podcast episodes...
            </div>
          ) : filteredPodcasts.length === 0 ? (
            <div className="rounded-xl bg-[#fafbf8] px-5 py-16 text-center">
              <div className="mb-3 text-4xl">♫</div>
              <h3 className="font-serif text-xl font-semibold">
                No episodes found
              </h3>
              <p className="mt-2 text-sm text-[#92998f]">
                Create your first podcast episode to get started.
              </p>
              <button
                onClick={openNewEditor}
                className="mt-5 rounded-full bg-[#304b3b] px-5 py-2.5 text-sm font-semibold text-white"
              >
                Create episode
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredPodcasts.map((podcast) => (
                <div
                  key={podcast.id}
                  className="flex flex-col gap-4 rounded-xl border border-[#edf0e9] p-3 transition hover:border-[#d8dfd3] sm:flex-row sm:items-center sm:p-4"
                >
                  <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-[#edf0e9]">
                    {podcast.coverImageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={podcast.coverImageUrl}
                        alt={podcast.title}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-2xl text-[#89998a]">
                        ♫
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="mb-1 flex flex-wrap items-center gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#a58b5a]">
                        EPISODE {podcast.episodeNumber}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                          podcast.status === "published"
                            ? "bg-[#e9f2e9] text-[#52785d]"
                            : "bg-[#f5efe3] text-[#a1844e]"
                        }`}
                      >
                        {podcast.status}
                      </span>
                    </div>

                    <h3 className="truncate font-serif text-lg font-semibold text-[#304237]">
                      {podcast.title}
                    </h3>

                    <p className="mt-1 text-xs text-[#92998f]">
                      {podcast.category} · {formatDate(podcast.releaseDate)}
                      {podcast.audioFileSize
                        ? ` · ${formatSize(podcast.audioFileSize)}`
                        : ""}
                    </p>
                  </div>

                  <div className="flex shrink-0 gap-2">
                    <button
                      onClick={() => openEditEditor(podcast)}
                      className="rounded-full border border-[#dfe5dc] px-4 py-2 text-xs font-semibold text-[#405746] transition hover:bg-[#f2f5ef]"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => void handleDelete(podcast)}
                      className="rounded-full border border-[#f0dddd] px-4 py-2 text-xs font-semibold text-[#a35e58] transition hover:bg-[#fff5f4]"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {editorOpen && (
          <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-[#17231b]/55 p-3 backdrop-blur-sm sm:p-6">
            <div className="my-auto w-full max-w-3xl rounded-2xl bg-white shadow-2xl">
              <div className="sticky top-0 z-10 flex items-center justify-between rounded-t-2xl border-b border-[#edf0e9] bg-white px-5 py-4 sm:px-7">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#a58b5a]">
                    PODCAST STUDIO
                  </p>
                  <h2 className="mt-1 font-serif text-2xl font-semibold text-[#304237]">
                    {editingId ? "Edit Episode" : "Create Episode"}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setEditorOpen(false)}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-[#f2f4ef] text-xl text-[#59685c] hover:bg-[#e8ece5]"
                  aria-label="Close editor"
                >
                  ×
                </button>
              </div>

              <form onSubmit={handleSave} className="space-y-6 p-5 sm:p-7">
                {error && (
                  <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    {error}
                  </div>
                )}

                {success && (
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
                    {success}
                  </div>
                )}

                <div className="grid gap-5 sm:grid-cols-2">
                  <label className="block sm:col-span-2">
                    <span className="mb-2 block text-xs font-semibold text-[#526054]">
                      Episode title *
                    </span>
                    <input
                      required
                      minLength={3}
                      maxLength={120}
                      value={draft.title}
                      onChange={(event) =>
                        updateDraft("title", event.target.value)
                      }
                      placeholder="e.g. Finding Your Inner Strength"
                      className="w-full rounded-xl border border-[#e3e8df] bg-[#fbfcfa] px-4 py-3 text-sm outline-none focus:border-[#879a82]"
                    />
                  </label>

                  <label className="block">
                    <span className="mb-2 block text-xs font-semibold text-[#526054]">
                      URL slug
                    </span>
                    <input
                      value={draft.slug}
                      onChange={(event) =>
                        updateDraft("slug", event.target.value)
                      }
                      placeholder="finding-your-inner-strength"
                      className="w-full rounded-xl border border-[#e3e8df] bg-[#fbfcfa] px-4 py-3 text-sm outline-none focus:border-[#879a82]"
                    />
                    <span className="mt-1 block text-[10px] text-[#9ba398]">
                      Leave empty to generate from title.
                    </span>
                  </label>

                  <label className="block">
                    <span className="mb-2 block text-xs font-semibold text-[#526054]">
                      Episode number *
                    </span>
                    <input
                      required
                      type="number"
                      min="1"
                      value={draft.episodeNumber}
                      onChange={(event) =>
                        updateDraft("episodeNumber", event.target.value)
                      }
                      placeholder="1"
                      className="w-full rounded-xl border border-[#e3e8df] bg-[#fbfcfa] px-4 py-3 text-sm outline-none focus:border-[#879a82]"
                    />
                  </label>

                  <label className="block">
                    <span className="mb-2 block text-xs font-semibold text-[#526054]">
                      Category *
                    </span>
                    <input
                      required
                      maxLength={80}
                      value={draft.category}
                      onChange={(event) =>
                        updateDraft("category", event.target.value)
                      }
                      placeholder="Mental Wellness"
                      className="w-full rounded-xl border border-[#e3e8df] bg-[#fbfcfa] px-4 py-3 text-sm outline-none focus:border-[#879a82]"
                    />
                  </label>

                  <label className="block">
                    <span className="mb-2 block text-xs font-semibold text-[#526054]">
                      Release date *
                    </span>
                    <input
                      required
                      type="date"
                      value={draft.releaseDate}
                      onChange={(event) =>
                        updateDraft("releaseDate", event.target.value)
                      }
                      className="w-full rounded-xl border border-[#e3e8df] bg-[#fbfcfa] px-4 py-3 text-sm outline-none focus:border-[#879a82]"
                    />
                  </label>

                  <label className="block sm:col-span-2">
                    <span className="mb-2 block text-xs font-semibold text-[#526054]">
                      Episode description *
                    </span>
                    <textarea
                      required
                      minLength={10}
                      maxLength={3000}
                      rows={5}
                      value={draft.description}
                      onChange={(event) =>
                        updateDraft("description", event.target.value)
                      }
                      placeholder="Write about this episode..."
                      className="w-full resize-y rounded-xl border border-[#e3e8df] bg-[#fbfcfa] px-4 py-3 text-sm leading-6 outline-none focus:border-[#879a82]"
                    />
                  </label>
                </div>

                <div className="rounded-xl border border-[#e8ece4] bg-[#fafbf8] p-4 sm:p-5">
                  <div className="mb-3 flex items-center justify-between gap-3">
                    <div>
                      <h3 className="text-sm font-semibold text-[#405344]">
                        Episode cover
                      </h3>
                      <p className="mt-1 text-xs text-[#92998f]">
                        JPG, PNG or WebP · Maximum 5 MB
                      </p>
                    </div>
                    {draft.coverImageUrl && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={draft.coverImageUrl}
                        alt="Episode cover preview"
                        className="h-16 w-16 rounded-lg object-cover"
                      />
                    )}
                  </div>

                  <label className="inline-flex cursor-pointer items-center rounded-full border border-[#dce4d8] bg-white px-4 py-2.5 text-xs font-semibold text-[#405746] hover:bg-[#f2f5ef]">
                    {uploadingCover ? "Uploading cover..." : "Upload featured image"}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      disabled={uploadingCover}
                      onChange={(event) => {
                        void handleCoverUpload(event.target.files?.[0]);
                        event.target.value = "";
                      }}
                    />
                  </label>

                  {!draft.coverImageUrl && (
                    <p className="mt-2 text-xs text-[#a35e58]">
                      Upload a cover image before saving.
                    </p>
                  )}
                </div>

                <div className="rounded-xl border border-[#e8ece4] p-4 sm:p-5">
                  <div className="mb-4">
                    <h3 className="text-sm font-semibold text-[#405344]">
                      Episode audio
                    </h3>
                    <p className="mt-1 text-xs leading-5 text-[#92998f]">
                      Upload an MP3 file or provide a direct HTTPS audio URL.
                    </p>
                  </div>

                  <div className="mb-4 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        updateDraft("audioType", "upload");
                        updateDraft("audioUrl", "");
                        updateDraft("audioFileName", "");
                        updateDraft("audioFileSize", 0);
                      }}
                      className={`rounded-full px-4 py-2 text-xs font-semibold ${
                        draft.audioType === "upload"
                          ? "bg-[#304b3b] text-white"
                          : "border border-[#e1e7de] text-[#657367]"
                      }`}
                    >
                      Upload MP3
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        updateDraft("audioType", "external");
                        updateDraft("audioUrl", "");
                        updateDraft("audioFileName", "");
                        updateDraft("audioFileSize", 0);
                      }}
                      className={`rounded-full px-4 py-2 text-xs font-semibold ${
                        draft.audioType === "external"
                          ? "bg-[#304b3b] text-white"
                          : "border border-[#e1e7de] text-[#657367]"
                      }`}
                    >
                      External audio URL
                    </button>
                  </div>

                  {draft.audioType === "upload" ? (
                    <>
                      <label className="inline-flex cursor-pointer items-center rounded-full border border-[#dce4d8] bg-[#fafbf8] px-4 py-2.5 text-xs font-semibold text-[#405746] hover:bg-[#f2f5ef]">
                        {uploadingAudio ? "Uploading MP3..." : "Choose MP3 file"}
                        <input
                          type="file"
                          accept=".mp3,audio/mpeg"
                          className="hidden"
                          disabled={uploadingAudio}
                          onChange={(event) => {
                            void handleAudioUpload(event.target.files?.[0]);
                            event.target.value = "";
                          }}
                        />
                      </label>

                      {draft.audioFileName && (
                        <div className="mt-3 rounded-lg bg-[#f1f5ef] p-3 text-xs text-[#4d6551]">
                          <strong>{draft.audioFileName}</strong>
                          <span className="ml-2 text-[#839083]">
                            {formatSize(draft.audioFileSize)}
                          </span>
                        </div>
                      )}

                      <p className="mt-3 text-[11px] leading-5 text-[#9a9f96]">
                        Maximum 100 MB. Actual upload limits depend on your
                        Cloudinary account and upload preset.
                      </p>
                    </>
                  ) : (
                    <label className="block">
                      <span className="mb-2 block text-xs font-semibold text-[#526054]">
                        Direct audio URL *
                      </span>
                      <input
                        type="url"
                        required
                        value={draft.audioUrl}
                        onChange={(event) =>
                          updateDraft("audioUrl", event.target.value)
                        }
                        placeholder="https://example.com/episode.mp3"
                        className="w-full rounded-xl border border-[#e3e8df] bg-[#fbfcfa] px-4 py-3 text-sm outline-none focus:border-[#879a82]"
                      />
                      <span className="mt-2 block text-[11px] leading-5 text-[#9a9f96]">
                        Use a direct, publicly playable HTTPS audio file URL.
                        A normal webpage or private sharing link may not play.
                      </span>
                    </label>
                  )}

                  {draft.audioUrl && (
                    <div className="mt-4">
                      <p className="mb-2 text-xs font-semibold text-[#526054]">
                        Audio preview
                      </p>
                      <audio
                        controls
                        preload="none"
                        src={draft.audioUrl}
                        className="w-full"
                      />
                    </div>
                  )}
                </div>

                <div className="flex flex-col gap-3 border-t border-[#edf0e9] pt-5 sm:flex-row sm:items-center sm:justify-between">
                  <label className="flex items-center gap-3 text-sm font-medium text-[#526054]">
                    <input
                      type="checkbox"
                      checked={draft.status === "published"}
                      onChange={(event) =>
                        updateDraft(
                          "status",
                          event.target.checked ? "published" : "draft"
                        )
                      }
                      className="h-4 w-4 accent-[#405d48]"
                    />
                    Publish this episode
                  </label>

                  <div className="flex flex-col-reverse gap-2 sm:flex-row">
                    <button
                      type="button"
                      onClick={() => setEditorOpen(false)}
                      className="rounded-full border border-[#e1e7de] px-5 py-3 text-xs font-semibold text-[#667267] hover:bg-[#f7f8f5]"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={
                        saving ||
                        uploadingCover ||
                        uploadingAudio ||
                        !draft.coverImageUrl ||
                        !draft.audioUrl
                      }
                      className="rounded-full bg-[#304b3b] px-6 py-3 text-xs font-semibold text-white shadow-lg shadow-[#304b3b]/10 transition hover:bg-[#233b2d] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {saving
                        ? "Saving..."
                        : editingId
                          ? "Save Changes"
                          : "Create Episode"}
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}


