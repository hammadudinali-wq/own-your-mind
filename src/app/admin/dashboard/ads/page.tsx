"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";

type AdStatus = "draft" | "published" | "paused";
type AdPlacement = "home-slim" | "home-dark" | "home-sidebar" | "article-inline" | "article-top" | "article-middle" | "article-bottom" | "sidebar";

type Ad = {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  destinationUrl: string;
  placement: AdPlacement;
  status: AdStatus;
  createdAt?: string | null;
  updatedAt?: string | null;
};

type AdForm = {
  title: string;
  description: string;
  imageUrl: string;
  destinationUrl: string;
  placement: AdPlacement;
  status: AdStatus;
};

const emptyForm: AdForm = {
  title: "",
  description: "",
  imageUrl: "",
  destinationUrl: "",
  placement: "home-slim",
  status: "draft",
};

const placements: { value: AdPlacement; label: string }[] = [
  { value: "home-slim", label: "Homepage — Slim Banner" },
  { value: "home-dark", label: "Homepage — Dark Banner" },
  { value: "article-inline", label: "Article — Legacy Inline" },
  { value: "article-top", label: "Article — Premium Top" },
  { value: "article-middle", label: "Article — Premium Middle" },
  { value: "article-bottom", label: "Article — Premium Bottom" },
  { value: "sidebar", label: "Sidebar" },
];

const statusStyles: Record<AdStatus, string> = {
  draft: "bg-slate-100 text-slate-600",
  published: "bg-emerald-100 text-emerald-700",
  paused: "bg-amber-100 text-[#F4B183]",
};

export default function AdsManagerPage() {
  const [ads, setAds] = useState<Ad[]>([]);
  const [form, setForm] = useState<AdForm>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");

  const loadAds = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/admin/ads", {
        cache: "no-store",
      });
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Could not load advertisements.");
      }

      setAds(data.ads ?? []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not load advertisements."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadAds();
  }, [loadAds]);

  function updateForm<K extends keyof AdForm>(key: K, value: AdForm[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function resetForm() {
    setForm(emptyForm);
    setEditingId(null);
    setMessage("");
    setError("");
  }

  async function uploadImage(file: File) {
    setError("");
    setMessage("");

    const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
    const uploadPreset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

    if (!cloudName || !uploadPreset) {
      setError("Cloudinary configuration is missing. Check your public environment variables.");
      return;
    }

    if (!file.type.startsWith("image/")) {
      setError("Please select an image file.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must be 5 MB or less.");
      return;
    }

    setUploading(true);

    try {
      const body = new FormData();
      body.append("file", file);
      body.append("upload_preset", uploadPreset);
      body.append("folder", "own-your-mind/ads");

      const response = await fetch(
        `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
        { method: "POST", body }
      );

      const result = await response.json();

      if (!response.ok || !result.secure_url) {
        throw new Error(result.error?.message || "Image upload failed.");
      }

      updateForm("imageUrl", result.secure_url);
      setMessage("Image uploaded successfully.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Image upload failed.");
    } finally {
      setUploading(false);
    }
  }

  function startEditing(ad: Ad) {
    setEditingId(ad.id);
    setForm({
      title: ad.title,
      description: ad.description,
      imageUrl: ad.imageUrl,
      destinationUrl: ad.destinationUrl,
      placement: ad.placement,
      status: ad.status,
    });
    setMessage("");
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function saveAd(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");

    try {
      const response = await fetch("/api/admin/ads", {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          ...(editingId ? { id: editingId } : {}),
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Could not save advertisement.");
      }

      setMessage(data.message || "Advertisement saved successfully.");
      resetForm();
      await loadAds();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save advertisement.");
    } finally {
      setSaving(false);
    }
  }

  async function changeStatus(ad: Ad, status: AdStatus) {
    setError("");
    setMessage("");

    try {
      const response = await fetch("/api/admin/ads", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...ad, status }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Could not update ad status.");
      }

      setMessage(`Advertisement ${status}.`);
      await loadAds();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update ad.");
    }
  }

  async function deleteAd(ad: Ad) {
    const confirmed = window.confirm(
      `Delete "${ad.title}" permanently? This cannot be undone.`
    );

    if (!confirmed) return;

    setError("");
    setMessage("");

    try {
      const response = await fetch(
        `/api/admin/ads?id=${encodeURIComponent(ad.id)}`,
        { method: "DELETE" }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Could not delete advertisement.");
      }

      setMessage("Advertisement deleted.");
      if (editingId === ad.id) resetForm();
      await loadAds();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete advertisement.");
    }
  }

  const visibleAds = ads.filter((ad) =>
    filter === "all" ? true : ad.status === filter
  );

  const publishedCount = ads.filter((ad) => ad.status === "published").length;
  const draftCount = ads.filter((ad) => ad.status === "draft").length;
  const pausedCount = ads.filter((ad) => ad.status === "paused").length;

  return (
    <div className="min-h-screen bg-[#f6f7f3] px-4 py-8 sm:px-7 lg:px-10">
      <div className="mx-auto max-w-[1450px]">
        <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.24em] text-[#b9825a]">
              Advertising Workspace
            </p>
            <h1 className="mt-2 font-serif text-3xl font-bold text-[#1f3d34] sm:text-4xl">
              Ads Manager
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-[#78877e]">
              Create and manage sponsored placements across OWN YOUR MIND.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              resetForm();
              document.getElementById("ad-form")?.scrollIntoView({ behavior: "smooth" });
            }}
            className="rounded-full bg-[#1f3d34] px-6 py-3 text-sm font-bold text-white shadow-lg transition hover:-translate-y-0.5 hover:bg-[#315a49]"
          >
            + Create Advertisement
          </button>
        </div>

        <div className="mb-8 grid gap-4 sm:grid-cols-3">
          {[
            { label: "Total Advertisements", value: ads.length, note: "All campaigns" },
            { label: "Published", value: publishedCount, note: "Visible on the website" },
            { label: "Drafts / Paused", value: draftCount + pausedCount, note: `${draftCount} drafts · ${pausedCount} paused` },
          ].map((item) => (
            <div key={item.label} className="rounded-3xl border border-[#e5eae4] bg-white p-6 shadow-sm">
              <p className="text-sm font-medium text-[#87948c]">{item.label}</p>
              <p className="mt-3 font-serif text-4xl font-bold text-[#1f3d34]">{item.value}</p>
              <p className="mt-2 text-xs text-[#9aa59e]">{item.note}</p>
            </div>
          ))}
        </div>

        {(error || message) && (
          <div className={`mb-6 rounded-2xl border px-5 py-4 text-sm ${
            error
              ? "border-red-200 bg-red-50 text-red-700"
              : "border-emerald-200 bg-emerald-50 text-emerald-800"
          }`}>
            {error || message}
          </div>
        )}

        <section id="ad-form" className="mb-9 overflow-hidden rounded-[28px] border border-[#e5eae4] bg-white shadow-sm">
          <div className="border-b border-[#edf0eb] px-6 py-5 sm:px-8">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#b9825a]">
              Campaign Setup
            </p>
            <h2 className="mt-1 font-serif text-2xl font-bold text-[#1f3d34]">
              {editingId ? "Edit Advertisement" : "Create New Advertisement"}
            </h2>
          </div>

          <form onSubmit={saveAd} className="grid gap-7 p-6 sm:p-8 lg:grid-cols-[1fr_340px]">
            <div className="space-y-5">
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#34483d]">Advertisement title</label>
                <input
                  required
                  maxLength={100}
                  value={form.title}
                  onChange={(e) => updateForm("title", e.target.value)}
                  placeholder="Enter a clear ad title"
                  className="w-full rounded-xl border border-[#dfe6df] bg-[#fbfcfa] px-4 py-3 text-sm outline-none transition focus:border-[#668875] focus:ring-4 focus:ring-[#668875]/10"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#34483d]">Description</label>
                <textarea
                  required
                  maxLength={300}
                  rows={3}
                  value={form.description}
                  onChange={(e) => updateForm("description", e.target.value)}
                  placeholder="Briefly describe this advertisement"
                  className="w-full resize-y rounded-xl border border-[#dfe6df] bg-[#fbfcfa] px-4 py-3 text-sm outline-none transition focus:border-[#668875] focus:ring-4 focus:ring-[#668875]/10"
                />
                <p className="mt-1 text-right text-xs text-[#9aa59e]">{form.description.length}/300</p>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#34483d]">Destination URL</label>
                <input
                  required
                  type="url"
                  value={form.destinationUrl}
                  onChange={(e) => updateForm("destinationUrl", e.target.value)}
                  placeholder="https://example.com"
                  className="w-full rounded-xl border border-[#dfe6df] bg-[#fbfcfa] px-4 py-3 text-sm outline-none transition focus:border-[#668875] focus:ring-4 focus:ring-[#668875]/10"
                />
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#34483d]">Placement</label>
                  <select
                    value={form.placement}
                    onChange={(e) => updateForm("placement", e.target.value as AdPlacement)}
                    className="w-full rounded-xl border border-[#dfe6df] bg-[#fbfcfa] px-4 py-3 text-sm outline-none focus:border-[#668875]"
                  >
                    {placements.map((item) => (
                      <option key={item.value} value={item.value}>{item.label}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#34483d]">Campaign status</label>
                  <select
                    value={form.status}
                    onChange={(e) => updateForm("status", e.target.value as AdStatus)}
                    className="w-full rounded-xl border border-[#dfe6df] bg-[#fbfcfa] px-4 py-3 text-sm outline-none focus:border-[#668875]"
                  >
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                    <option value="paused">Paused</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  disabled={saving || uploading}
                  type="submit"
                  className="rounded-full bg-[#1f3d34] px-7 py-3 text-sm font-bold text-white transition hover:bg-[#315a49] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving ? "Saving..." : editingId ? "Save Changes" : "Create Advertisement"}
                </button>
                {editingId && (
                  <button
                    type="button"
                    onClick={resetForm}
                    className="rounded-full border border-[#dfe6df] px-6 py-3 text-sm font-semibold text-[#52665a] hover:bg-[#f6f7f3]"
                  >
                    Cancel Editing
                  </button>
                )}
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-[#34483d]">Advertisement image</label>
              <div className="overflow-hidden rounded-2xl border border-dashed border-[#cbd8cc] bg-[#f8faf7]">
                {form.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={form.imageUrl} alt="Advertisement preview" className="h-52 w-full object-cover" />
                ) : (
                  <div className="flex h-52 flex-col items-center justify-center px-5 text-center">
                    
                    <p className="mt-2 text-sm font-semibold text-[#52665a]">Upload featured image</p>
                    
                  </div>
                )}
                <div className="border-t border-[#e5eae4] p-4">
                  <label className="flex cursor-pointer items-center justify-center rounded-xl bg-[#eaf1e9] px-4 py-3 text-sm font-bold text-[#315a49] transition hover:bg-[#dce9dc]">
                    {uploading ? "Uploading image..." : "Choose Image"}
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/gif"
                      className="sr-only"
                      disabled={uploading}
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) void uploadImage(file);
                        e.currentTarget.value = "";
                      }}
                    />
                  </label>
                  {form.imageUrl && (
                    <button
                      type="button"
                      onClick={() => updateForm("imageUrl", "")}
                      className="mt-2 w-full py-2 text-xs font-semibold text-red-600 hover:underline"
                    >
                      Remove image
                    </button>
                  )}
                </div>
              </div>
              <p className="mt-3 text-xs leading-5 text-[#929e96]">
                Images are uploaded to your existing Cloudinary account.
              </p>
            </div>
          </form>
        </section>

        <section className="overflow-hidden rounded-[28px] border border-[#e5eae4] bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-4 border-b border-[#edf0eb] px-6 py-5 sm:flex-row sm:items-center sm:px-8">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#b9825a]">Campaign Library</p>
              <h2 className="mt-1 font-serif text-2xl font-bold text-[#1f3d34]">All Advertisements</h2>
            </div>
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="rounded-full border border-[#dfe6df] bg-[#fbfcfa] px-4 py-2.5 text-sm font-semibold text-[#52665a] outline-none"
            >
              <option value="all">All campaigns</option>
              <option value="published">Published</option>
              <option value="draft">Drafts</option>
              <option value="paused">Paused</option>
            </select>
          </div>

          <div className="divide-y divide-[#edf0eb]">
            {loading ? (
              <div className="p-12 text-center text-sm text-[#87948c]">Loading advertisements...</div>
            ) : visibleAds.length === 0 ? (
              <div className="p-12 text-center">
                <p className="font-serif text-xl font-bold text-[#1f3d34]">No advertisements yet</p>
                <p className="mt-2 text-sm text-[#87948c]">Create your first campaign using the form above.</p>
              </div>
            ) : (
              visibleAds.map((ad) => (
                <article key={ad.id} className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:p-6">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={ad.imageUrl} alt="" className="h-28 w-full rounded-2xl object-cover sm:w-40" />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-serif text-lg font-bold text-[#1f3d34]">{ad.title}</h3>
                      <span className={`rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wider ${statusStyles[ad.status]}`}>
                        {ad.status}
                      </span>
                    </div>
                    <p className="mt-1 line-clamp-2 text-sm text-[#78877e]">{ad.description}</p>
                    <p className="mt-2 text-xs font-semibold text-[#a17b56]">
                      {placements.find((item) => item.value === ad.placement)?.label ?? ad.placement}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button type="button" onClick={() => startEditing(ad)} className="rounded-full border border-[#dfe6df] px-4 py-2 text-xs font-bold text-[#315a49] hover:bg-[#f3f6f1]">
                      Edit
                    </button>
                    {ad.status === "published" ? (
                      <button type="button" onClick={() => void changeStatus(ad, "paused")} className="rounded-full bg-amber-50 px-4 py-2 text-xs font-bold text-[#F4B183] hover:bg-amber-100">
                        Pause
                      </button>
                    ) : (
                      <button type="button" onClick={() => void changeStatus(ad, "published")} className="rounded-full bg-emerald-50 px-4 py-2 text-xs font-bold text-emerald-700 hover:bg-emerald-100">
                        Publish
                      </button>
                    )}
                    <button type="button" onClick={() => void deleteAd(ad)} className="rounded-full bg-red-50 px-4 py-2 text-xs font-bold text-red-600 hover:bg-red-100">
                      Delete
                    </button>
                  </div>
                </article>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}






