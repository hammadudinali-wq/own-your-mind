"use client";
import NextImage from "next/image";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";

type Status = "draft" | "published";

type Freebie = {
  id: string;
  title: string;
  slug: string;
  description: string;
  category: string;
  status: Status;
  coverImageUrl: string;
  fileUrl: string;
  fileName: string;
  fileSize: number;
  createdAt?: number;
  updatedAt?: number;
};

type FreebieForm = Omit<Freebie, "id" | "createdAt" | "updatedAt">;

const API = "/api/admin/freebies";

const inputClass =
  "w-full rounded-2xl border border-[#dce5dc] bg-white px-4 py-3 text-sm text-[#22312c] outline-none transition placeholder:text-[#a0aaa3] focus:border-[#6f9a86] focus:ring-4 focus:ring-[#6f9a86]/15";

const labelClass = "mb-2 block text-[13px] font-bold text-[#344b40]";

const emptyForm: FreebieForm = {
  title: "",
  slug: "",
  description: "",
  category: "",
  status: "draft",
  coverImageUrl: "",
  fileUrl: "",
  fileName: "",
  fileSize: 0,
};

function slugify(value: string) {
  return value.toLowerCase().trim()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function formatSize(bytes: number) {
  if (!bytes) return "0 KB";
  return bytes < 1024 * 1024
    ? `${(bytes / 1024).toFixed(0)} KB`
    : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

async function uploadToCloudinary(file: File, resource: "image" | "raw") {
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const uploadPreset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

  if (!cloudName || !uploadPreset) {
    throw new Error("Cloudinary configuration is missing in .env.local.");
  }

  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_preset", uploadPreset);
  formData.append("folder", "own-your-mind/freebies");

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${cloudName}/${resource}/upload`,
    { method: "POST", body: formData }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data?.error?.message || "Cloudinary upload failed.");
  }

  if (typeof data.secure_url !== "string" || !data.secure_url.startsWith("https://")) {
    throw new Error("Cloudinary did not return a valid secure URL.");
  }

  return data.secure_url as string;
}

async function apiRequest<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...init?.headers,
    },
    cache: "no-store",
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(data?.error || "Something went wrong.");
  }

  return data as T;
}

export default function FreebiesAdminPage() {
  const [freebies, setFreebies] = useState<Freebie[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [uploadingPdf, setUploadingPdf] = useState(false);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FreebieForm>(emptyForm);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [notice, setNotice] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const coverInput = useRef<HTMLInputElement>(null);
  const pdfInput = useRef<HTMLInputElement>(null);

  const loadFreebies = useCallback(async () => {
    try {
      const data = await apiRequest<{ freebies: Freebie[] }>(API);
      setFreebies(data.freebies || []);
    } catch (error) {
      setNotice({
        type: "error",
        message: error instanceof Error ? error.message : "Could not load freebies.",
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    async function fetchFreebies() {
      try {
        const data = await apiRequest<{ freebies: Freebie[] }>(API);
        if (active) setFreebies(data.freebies || []);
      } catch (error) {
        if (active) {
          setNotice({
            type: "error",
            message: error instanceof Error ? error.message : "Could not load freebies.",
          });
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void fetchFreebies();

    return () => {
      active = false;
    };
  }, []);

  const filteredFreebies = useMemo(() => {
    const term = search.trim().toLowerCase();

    return freebies.filter((item) => {
      const matchesSearch =
        !term ||
        item.title.toLowerCase().includes(term) ||
        item.category.toLowerCase().includes(term);

      const matchesFilter = filter === "all" || item.status === filter;
      return matchesSearch && matchesFilter;
    });
  }, [freebies, search, filter]);

  const publishedCount = freebies.filter((item) => item.status === "published").length;
  const draftCount = freebies.length - publishedCount;

  function openCreate() {
    setEditingId(null);
    setForm(emptyForm);
    setNotice(null);
    setEditorOpen(true);
  }

  function openEdit(item: Freebie) {
    setEditingId(item.id);
    setForm({
      title: item.title,
      slug: item.slug,
      description: item.description,
      category: item.category,
      status: item.status,
      coverImageUrl: item.coverImageUrl,
      fileUrl: item.fileUrl,
      fileName: item.fileName,
      fileSize: item.fileSize,
    });
    setNotice(null);
    setEditorOpen(true);
  }

  function updateField<K extends keyof FreebieForm>(key: K, value: FreebieForm[K]) {
    setForm((previous) => ({ ...previous, [key]: value }));
  }

  async function handleCoverUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setNotice({ type: "error", message: "Cover must be JPG, PNG or WebP." });
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setNotice({ type: "error", message: "Cover image must be 5 MB or less." });
      event.target.value = "";
      return;
    }

    setUploadingCover(true);
    setNotice(null);

    try {
      const url = await uploadToCloudinary(file, "image");
      updateField("coverImageUrl", url);
      setNotice({ type: "success", message: "Cover image uploaded successfully." });
    } catch (error) {
      setNotice({
        type: "error",
        message: error instanceof Error ? error.message : "Cover upload failed.",
      });
    } finally {
      setUploadingCover(false);
      event.target.value = "";
    }
  }

  async function handlePdfUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      setNotice({ type: "error", message: "Please select a PDF file." });
      event.target.value = "";
      return;
    }

    if (file.size > 25 * 1024 * 1024) {
      setNotice({ type: "error", message: "PDF must be 25 MB or less." });
      event.target.value = "";
      return;
    }

    setUploadingPdf(true);
    setNotice(null);

    try {
      const url = await uploadToCloudinary(file, "raw");
      updateField("fileUrl", url);
      updateField("fileName", file.name);
      updateField("fileSize", file.size);
      setNotice({ type: "success", message: "PDF uploaded successfully." });
    } catch (error) {
      setNotice({
        type: "error",
        message: error instanceof Error ? error.message : "PDF upload failed.",
      });
    } finally {
      setUploadingPdf(false);
      event.target.value = "";
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!form.coverImageUrl) {
      setNotice({ type: "error", message: "Please upload a cover image first." });
      return;
    }

    if (!form.fileUrl || !form.fileName) {
      setNotice({ type: "error", message: "Please upload the PDF resource first." });
      return;
    }

    const payload = {
      ...form,
      slug: slugify(form.slug || form.title),
    };

    setSaving(true);
    setNotice(null);

    try {
      if (editingId) {
        await apiRequest(API, {
          method: "PATCH",
          body: JSON.stringify({ id: editingId, ...payload }),
        });
        setNotice({ type: "success", message: "Freebie updated successfully." });
      } else {
        await apiRequest(API, {
          method: "POST",
          body: JSON.stringify(payload),
        });
        setNotice({ type: "success", message: "Freebie created successfully." });
      }

      setEditorOpen(false);
      setForm(emptyForm);
      setEditingId(null);
      await loadFreebies();
    } catch (error) {
      setNotice({
        type: "error",
        message: error instanceof Error ? error.message : "Could not save freebie.",
      });
    } finally {
      setSaving(false);
    }
  }

  async function deleteFreebie(item: Freebie) {
    const confirmed = window.confirm(`Delete "${item.title}" permanently?`);
    if (!confirmed) return;

    try {
      await apiRequest(`${API}?id=${encodeURIComponent(item.id)}`, { method: "DELETE" });
      setNotice({ type: "success", message: "Freebie deleted successfully." });
      await loadFreebies();
    } catch (error) {
      setNotice({
        type: "error",
        message: error instanceof Error ? error.message : "Could not delete freebie.",
      });
    }
  }

  async function toggleStatus(item: Freebie) {
    try {
      await apiRequest(API, {
        method: "PATCH",
        body: JSON.stringify({
          id: item.id,
          title: item.title,
          slug: item.slug,
          description: item.description,
          category: item.category,
          status: item.status === "published" ? "draft" : "published",
          coverImageUrl: item.coverImageUrl,
          fileUrl: item.fileUrl,
          fileName: item.fileName,
          fileSize: item.fileSize,
        }),
      });
      setNotice({ type: "success", message: "Freebie status updated." });
      await loadFreebies();
    } catch (error) {
      setNotice({
        type: "error",
        message: error instanceof Error ? error.message : "Could not update status.",
      });
    }
  }

  return (
    <div className="min-h-screen bg-[#f6f7f3] px-4 py-7 sm:px-7 lg:px-10 lg:py-9">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.25em] text-[#a17b55]">
              Content Library
            </p>
            <h1 className="font-serif text-3xl font-bold text-[#1f3d34] sm:text-4xl">
              Freebies & Resources
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-[#78877e]">
              Create downloadable resources and share valuable tools with your community.
            </p>
          </div>

          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-b from-[#3f6b5a] to-[#1f3d34] px-6 py-3 text-sm font-bold text-white shadow-lg shadow-[#1f3d34]/15 transition hover:-translate-y-0.5"
          >
            <span className="text-lg leading-none">+</span>
            Add New Freebie
          </button>
        </div>

        <div className="mb-7 grid gap-4 sm:grid-cols-3">
          {[
            { label: "Total Resources", value: freebies.length, detail: "All saved freebies" },
            { label: "Published", value: publishedCount, detail: "Visible on your website" },
            { label: "Drafts", value: draftCount, detail: "Not visible to visitors" },
          ].map((stat) => (
            <div key={stat.label} className="rounded-3xl border border-[#e4e9e1] bg-white p-5 shadow-[0_8px_30px_-24px_rgba(31,61,52,0.3)]">
              <p className="text-xs font-semibold text-[#87948b]">{stat.label}</p>
              <p className="mt-2 font-serif text-3xl font-bold text-[#1f3d34]">{stat.value}</p>
              <p className="mt-1 text-xs text-[#9aa49d]">{stat.detail}</p>
            </div>
          ))}
        </div>

        {notice && !editorOpen && (
          <div className={`mb-5 rounded-2xl border px-4 py-3 text-sm ${
            notice.type === "success"
              ? "border-[#cfe3d3] bg-[#edf6ee] text-[#35644a]"
              : "border-[#f0d2ca] bg-[#fff1ed] text-[#a24d3b]"
          }`}>
            {notice.message}
          </div>
        )}

        <section className="overflow-hidden rounded-[28px] border border-[#e4e9e1] bg-white shadow-[0_15px_45px_-35px_rgba(31,61,52,0.35)]">
          <div className="flex flex-col gap-3 border-b border-[#edf0eb] p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div>
              <h2 className="font-serif text-xl font-bold text-[#294638]">Your Resources</h2>
              <p className="mt-1 text-xs text-[#929d95]">Manage, edit and publish your downloadable content.</p>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search resources..."
                className="w-full rounded-full border border-[#e1e8df] bg-[#fbfcfa] px-4 py-2.5 text-sm outline-none focus:border-[#7b9c89] sm:w-52"
              />
              <select
                value={filter}
                onChange={(event) => setFilter(event.target.value)}
                className="rounded-full border border-[#e1e8df] bg-[#fbfcfa] px-4 py-2.5 text-sm text-[#344b40] outline-none"
              >
                <option value="all">All statuses</option>
                <option value="published">Published</option>
                <option value="draft">Drafts</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="p-14 text-center text-sm text-[#829087]">Loading your resources...</div>
          ) : filteredFreebies.length === 0 ? (
            <div className="px-6 py-16 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#edf4ee] text-2xl text-[#547663]">✦</div>
              <h3 className="mt-4 font-serif text-xl font-bold text-[#294638]">
                {freebies.length ? "No matching resources" : "Your resource library is empty"}
              </h3>
              <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-[#89968d]">
                {freebies.length ? "Try a different search or status filter." : "Add your first free resource to make it available to your visitors."}
              </p>
              {!freebies.length && (
                <button onClick={openCreate} className="mt-5 rounded-full bg-[#24483a] px-5 py-2.5 text-sm font-bold text-white">
                  Create your first freebie
                </button>
              )}
            </div>
          ) : (
            <div className="divide-y divide-[#edf0eb]">
              {filteredFreebies.map((item) => (
                <div key={item.id} className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:px-6">
                  <NextImage
                    src={item.coverImageUrl} width={576} height={384} unoptimized
                    alt={item.title}
                    className="h-24 w-full rounded-2xl border border-[#e8ede7] object-cover sm:w-36"
                  />

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-serif text-lg font-bold text-[#294638]">{item.title}</h3>
                      <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${
                        item.status === "published"
                          ? "bg-[#eaf4eb] text-[#477552]"
                          : "bg-[#f5f0e6] text-[#9a7848]"
                      }`}>
                        {item.status}
                      </span>
                    </div>
                    <p className="mt-1 line-clamp-2 text-sm leading-5 text-[#849087]">{item.description}</p>
                    <div className="mt-2 flex flex-wrap items-center gap-3 text-[11px] font-medium text-[#9aa49d]">
                      <span>{item.category}</span>
                      <span>·</span>
                      <span>{item.fileName}</span>
                      <span>·</span>
                      <span>{formatSize(item.fileSize)}</span>
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-wrap gap-2">
                    <button
                      onClick={() => void toggleStatus(item)}
                      className="rounded-full border border-[#dce7dd] px-3.5 py-2 text-xs font-bold text-[#42634f] transition hover:bg-[#edf5ee]"
                    >
                      {item.status === "published" ? "Unpublish" : "Publish"}
                    </button>
                    <button
                      onClick={() => openEdit(item)}
                      className="rounded-full bg-[#edf2ed] px-3.5 py-2 text-xs font-bold text-[#355846] transition hover:bg-[#dfeae0]"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => void deleteFreebie(item)}
                      className="rounded-full border border-[#f0dcd6] px-3.5 py-2 text-xs font-bold text-[#a45b4b] transition hover:bg-[#fff2ee]"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {editorOpen && (
          <div className="fixed inset-0 z-50 overflow-y-auto bg-[#142b23]/55 px-3 py-5 backdrop-blur-sm sm:px-6 sm:py-10">
            <div className="mx-auto max-w-3xl overflow-hidden rounded-[28px] bg-[#fbfcf9] shadow-2xl">
              <div className="flex items-start justify-between gap-4 bg-gradient-to-r from-[#1b3a30] to-[#315b48] px-6 py-6 text-white sm:px-8">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#e8c69e]">
                    Resource Studio
                  </p>
                  <h2 className="mt-2 font-serif text-2xl font-bold">
                    {editingId ? "Edit Freebie" : "Create New Freebie"}
                  </h2>
                  <p className="mt-1 text-xs text-white/65">Add the details and upload your downloadable PDF.</p>
                </div>
                <button
                  type="button"
                  onClick={() => setEditorOpen(false)}
                  aria-label="Close editor"
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-xl text-white hover:bg-white/20"
                >
                  ×
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6 p-5 sm:p-8">
                {notice && (
                  <div className={`rounded-2xl border px-4 py-3 text-sm ${
                    notice.type === "success"
                      ? "border-[#cfe3d3] bg-[#edf6ee] text-[#35644a]"
                      : "border-[#f0d2ca] bg-[#fff1ed] text-[#a24d3b]"
                  }`}>
                    {notice.message}
                  </div>
                )}

                <div className="grid gap-5 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label className={labelClass}>Resource Title *</label>
                    <input
                      required
                      minLength={3}
                      maxLength={120}
                      value={form.title}
                      onChange={(event) => {
                        const title = event.target.value;
                        setForm((previous) => ({
                          ...previous,
                          title,
                          slug: previous.slug ? previous.slug : slugify(title),
                        }));
                      }}
                      placeholder="e.g. Daily Mindfulness Journal"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>URL Slug</label>
                    <input
                      value={form.slug}
                      onChange={(event) => updateField("slug", slugify(event.target.value))}
                      placeholder="daily-mindfulness-journal"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Category *</label>
                    <input
                      required
                      maxLength={60}
                      value={form.category}
                      onChange={(event) => updateField("category", event.target.value)}
                      placeholder="e.g. Journals, Worksheets"
                      className={inputClass}
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className={labelClass}>Description *</label>
                    <textarea
                      required
                      minLength={10}
                      maxLength={700}
                      rows={4}
                      value={form.description}
                      onChange={(event) => updateField("description", event.target.value)}
                      placeholder="Explain what this resource includes and how it can help..."
                      className={`${inputClass} resize-y`}
                    />
                    <p className="mt-1 text-right text-[11px] text-[#9aa49d]">{form.description.length}/700</p>
                  </div>
                </div>

                <div className="rounded-3xl border border-[#e4eae2] bg-white p-5">
                  <div className="mb-4">
                    <h3 className="font-serif text-lg font-bold text-[#294638]">Cover Image</h3>
                    <p className="mt-1 text-xs text-[#89968d]">JPG, PNG or WebP · Maximum 5 MB</p>
                  </div>

                  {form.coverImageUrl ? (
                    <div className="relative overflow-hidden rounded-2xl">
                      <NextImage src={form.coverImageUrl} width={960} height={576} unoptimized alt="Freebie cover preview" className="h-48 w-full object-cover" />
                      <button
                        type="button"
                        onClick={() => updateField("coverImageUrl", "")}
                        className="absolute right-3 top-3 rounded-full bg-white/95 px-4 py-2 text-xs font-bold text-[#8c5144] shadow"
                      >
                        Remove image
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => coverInput.current?.click()}
                      disabled={uploadingCover}
                      className="flex min-h-36 w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#cbd9cd] bg-[#f8faf6] px-4 py-6 text-center transition hover:border-[#71947c] hover:bg-[#f0f6ef] disabled:opacity-60"
                    >
                      <span className="text-3xl text-[#6e9078]">↑</span>
                      <span className="mt-2 text-sm font-bold text-[#42634f]">
                        {uploadingCover ? "Uploading cover..." : "Choose cover image"}
                      </span>
                      <span className="mt-1 text-xs text-[#9aa49d]">Select an image from your computer</span>
                    </button>
                  )}

                  <input
                    ref={coverInput}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleCoverUpload}
                    className="hidden"
                  />
                  {uploadingCover && <p className="mt-3 text-xs font-semibold text-[#547663]">Uploading image to Cloudinary...</p>}
                </div>

                <div className="rounded-3xl border border-[#e4eae2] bg-white p-5">
                  <div className="mb-4">
                    <h3 className="font-serif text-lg font-bold text-[#294638]">Downloadable PDF</h3>
                    <p className="mt-1 text-xs text-[#89968d]">PDF only · Maximum 25 MB</p>
                  </div>

                  {form.fileUrl ? (
                    <div className="flex flex-col gap-3 rounded-2xl bg-[#f1f6f0] p-4 sm:flex-row sm:items-center">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white text-xs font-black text-[#a65e4d] shadow-sm">PDF</div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-bold text-[#365744]">{form.fileName}</p>
                        <p className="mt-1 text-xs text-[#84958a]">{formatSize(form.fileSize)} · Uploaded to Cloudinary</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          updateField("fileUrl", "");
                          updateField("fileName", "");
                          updateField("fileSize", 0);
                        }}
                        className="rounded-full border border-[#e8d4cf] px-4 py-2 text-xs font-bold text-[#a45b4b]"
                      >
                        Remove PDF
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => pdfInput.current?.click()}
                      disabled={uploadingPdf}
                      className="flex min-h-32 w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#cbd9cd] bg-[#f8faf6] px-4 py-6 text-center transition hover:border-[#71947c] hover:bg-[#f0f6ef] disabled:opacity-60"
                    >
                      <span className="text-3xl text-[#6e9078]">↑</span>
                      <span className="mt-2 text-sm font-bold text-[#42634f]">
                        {uploadingPdf ? "Uploading PDF..." : "Choose PDF resource"}
                      </span>
                      <span className="mt-1 text-xs text-[#9aa49d]">Select the file visitors will download</span>
                    </button>
                  )}

                  <input
                    ref={pdfInput}
                    type="file"
                    accept="application/pdf,.pdf"
                    onChange={handlePdfUpload}
                    className="hidden"
                  />
                  {uploadingPdf && <p className="mt-3 text-xs font-semibold text-[#547663]">Uploading PDF to Cloudinary...</p>}
                </div>

                <div>
                  <label className={labelClass}>Publishing Status</label>
                  <select
                    value={form.status}
                    onChange={(event) => updateField("status", event.target.value as Status)}
                    className={inputClass}
                  >
                    <option value="draft">Save as Draft</option>
                    <option value="published">Publish on Website</option>
                  </select>
                  <p className="mt-2 text-xs text-[#929d95]">
                    Draft resources remain private. Published resources appear on the public Freebies page.
                  </p>
                </div>

                <div className="flex flex-col-reverse gap-3 border-t border-[#e8ede6] pt-5 sm:flex-row sm:justify-end">
                  <button
                    type="button"
                    onClick={() => setEditorOpen(false)}
                    className="rounded-full border border-[#dce5dc] px-6 py-3 text-sm font-bold text-[#607166] hover:bg-[#f2f5f0]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving || uploadingCover || uploadingPdf}
                    className="rounded-full bg-gradient-to-b from-[#3f6b5a] to-[#1f3d34] px-7 py-3 text-sm font-bold text-white shadow-lg shadow-[#1f3d34]/15 transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {saving ? "Saving..." : editingId ? "Save Changes" : form.status === "published" ? "Publish Freebie" : "Save Draft"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}


