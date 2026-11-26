"use client";

import { useEffect, useMemo, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import Link from "next/link";

/* ---------- TYPES ---------- */
type Status = "active" | "hidden";

type Category = {
  id: string;
  name: string;
  slug: string;
  description: string;
  status: Status;
  articleCount: number;
};

type FormState = {
  name: string;
  slug: string;
  description: string;
  status: Status;
};

type ModalState = { mode: "create" } | { mode: "edit"; id: string } | null;
type ToastState = { type: "success" | "error"; message: string } | null;

/* ---------- CONFIG ---------- */
const API = "/api/admin/categories";

const emptyForm: FormState = { name: "", slug: "", description: "", status: "active" };

const avatarColors = [
  ["#cfe5d6", "#3f6b5a"],
  ["#f6dcc1", "#b9825a"],
  ["#d9e4f2", "#4a6fa5"],
  ["#eadcf0", "#7a5a96"],
  ["#f4e3e3", "#a0524a"],
  ["#fdf0c8", "#8a6d12"],
];

const inputCls =
  "w-full rounded-2xl border border-[#dce5dc] bg-white px-4 py-3 text-[15px] text-[#22312c] outline-none transition-all placeholder:text-[#9aa8a1] focus:border-[#6f9a86] focus:ring-4 focus:ring-[#6f9a86]/20";

/* ---------- HELPERS ---------- */
function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function colorFor(name: string) {
  let sum = 0;
  for (let i = 0; i < name.length; i++) sum += name.charCodeAt(i);
  return avatarColors[sum % avatarColors.length];
}

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: { "Content-Type": "application/json" },
    cache: "no-store",
  });

  let data: unknown = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }

  if (!res.ok) {
    const message =
      data &&
      typeof data === "object" &&
      "error" in data &&
      typeof (data as { error: unknown }).error === "string"
        ? (data as { error: string }).error
        : "Something went wrong. Please try again.";
    throw new Error(message);
  }

  return data as T;
}

/* ---------- ICONS ---------- */
function Svg({ children, size = 18 }: { children: ReactNode; size?: number }) {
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

const PlusIcon = () => (
  <Svg>
    <line x1="12" y1="5" x2="12" y2="19" />
    <line x1="5" y1="12" x2="19" y2="12" />
  </Svg>
);
const SearchIcon = () => (
  <Svg>
    <circle cx="11" cy="11" r="7" />
    <line x1="21" y1="21" x2="16.5" y2="16.5" />
  </Svg>
);
const EditIcon = () => (
  <Svg size={16}>
    <path d="M12 20h9" />
    <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
  </Svg>
);
const TrashIcon = () => (
  <Svg size={16}>
    <polyline points="3 6 5 6 21 6" />
    <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
    <path d="M10 11v6M14 11v6" />
    <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
  </Svg>
);
const TagIcon = () => (
  <Svg size={22}>
    <path d="M20.6 13.4l-7.2 7.2a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z" />
    <circle cx="7.5" cy="7.5" r="1.2" />
  </Svg>
);
const CheckIcon = () => (
  <Svg size={22}>
    <path d="M22 11.1V12a10 10 0 1 1-5.9-9.1" />
    <polyline points="22 4 12 14 9 11" />
  </Svg>
);
const InboxIcon = () => (
  <Svg size={22}>
    <polyline points="22 12 16 12 14 15 10 15 8 12 2 12" />
    <path d="M5.5 5.1L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.5-6.9A2 2 0 0 0 16.8 4H7.2a2 2 0 0 0-1.7 1.1z" />
  </Svg>
);
const XIcon = () => (
  <Svg size={20}>
    <line x1="6" y1="6" x2="18" y2="18" />
    <line x1="18" y1="6" x2="6" y2="18" />
  </Svg>
);
const AlertIcon = () => (
  <Svg size={26}>
    <circle cx="12" cy="12" r="10" />
    <line x1="12" y1="8" x2="12" y2="12" />
    <line x1="12" y1="16" x2="12.01" y2="16" />
  </Svg>
);

/* ---------- PAGE ---------- */
export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [unassigned, setUnassigned] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | Status>("all");

  const [modal, setModal] = useState<ModalState>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [slugTouched, setSlugTouched] = useState(false);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [toast, setToast] = useState<ToastState>(null);

  /* Load categories */
  useEffect(() => {
    let alive = true;

    async function run() {
      try {
        const data = await request<{ categories?: Category[]; unassignedArticles?: number }>(API);
        if (!alive) return;
        setCategories(data.categories ?? []);
        setUnassigned(data.unassignedArticles ?? 0);
        setLoadError("");
      } catch (err) {
        if (!alive) return;
        setLoadError(err instanceof Error ? err.message : "Could not load categories.");
      } finally {
        if (alive) setLoading(false);
      }
    }

    void run();
    return () => {
      alive = false;
    };
  }, [refreshKey]);

  /* Auto-hide toast */
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return categories.filter((c) => {
      const matchesStatus = filter === "all" || c.status === filter;
      const matchesQuery = !q || c.name.toLowerCase().includes(q) || c.slug.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [categories, query, filter]);

  const activeCount = categories.filter((c) => c.status === "active").length;

  function reload() {
    setLoading(true);
    setLoadError("");
    setRefreshKey((k) => k + 1);
  }

  function openCreate() {
    setForm(emptyForm);
    setSlugTouched(false);
    setFormError("");
    setModal({ mode: "create" });
  }

  function openEdit(c: Category) {
    setForm({ name: c.name, slug: c.slug, description: c.description, status: c.status });
    setSlugTouched(true);
    setFormError("");
    setModal({ mode: "edit", id: c.id });
  }

  function closeModal() {
    if (saving) return;
    setModal(null);
  }

  function onNameChange(value: string) {
    setForm((f) => ({ ...f, name: value, slug: slugTouched ? f.slug : slugify(value) }));
  }

  async function handleSave(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const name = form.name.trim();
    const slug = slugify(form.slug || form.name);
    const editId = modal?.mode === "edit" ? modal.id : null;

    if (name.length < 2) {
      setFormError("Please enter a category name (at least 2 characters).");
      return;
    }
    if (!slug) {
      setFormError("Please enter a valid slug.");
      return;
    }
    if (categories.some((c) => c.slug === slug && c.id !== editId)) {
      setFormError("This slug is already used by another category.");
      return;
    }

    setSaving(true);
    setFormError("");

    try {
      const payload = { name, slug, description: form.description.trim(), status: form.status };

      if (editId) {
        const data = await request<{ category: Category }>(API, {
          method: "PATCH",
          body: JSON.stringify({ id: editId, ...payload }),
        });
        setCategories((prev) => prev.map((c) => (c.id === editId ? { ...c, ...data.category } : c)));
        setToast({ type: "success", message: "Category updated." });
      } else {
        const data = await request<{ category: Category }>(API, {
          method: "POST",
          body: JSON.stringify(payload),
        });
        setCategories((prev) => [
          { ...data.category, articleCount: data.category.articleCount ?? 0 },
          ...prev,
        ]);
        setToast({ type: "success", message: "Category added." });
      }

      setModal(null);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Could not save. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);

    try {
      await request<{ success?: boolean }>(`${API}?id=${encodeURIComponent(deleteTarget.id)}`, {
        method: "DELETE",
      });
      setCategories((prev) => prev.filter((c) => c.id !== deleteTarget.id));
      setToast({ type: "success", message: "Category deleted." });
      setDeleteTarget(null);
    } catch (err) {
      setToast({
        type: "error",
        message: err instanceof Error ? err.message : "Could not delete. Please try again.",
      });
    } finally {
      setDeleting(false);
    }
  }

  const stats = [
    { title: "Total Categories", value: categories.length, icon: <TagIcon />, tint: "#e4f1e8", color: "#3f6b5a" },
    { title: "Active Categories", value: activeCount, icon: <CheckIcon />, tint: "#f6e8d8", color: "#b9825a" },
    { title: "Unassigned Articles", value: unassigned, icon: <InboxIcon />, tint: "#e3ebf6", color: "#4a6fa5" },
  ];

  return (
    <div className="min-h-screen bg-[#f6f7f3] px-5 py-8 text-[#22312c] sm:px-8 lg:px-10">
      <div className="mx-auto max-w-[1400px]">
        <p className="mb-4 text-xs font-medium text-[#89968d]">OWN YOUR MIND / Dashboard / Categories</p>

        {/* Banner */}
        <section className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-[#16322a] via-[#3f6b5a] to-[#6f9a86] px-7 py-9 text-white shadow-[0_30px_60px_-34px_rgba(31,61,52,0.8)] sm:px-10">
          <div
            className="pointer-events-none absolute inset-0 opacity-60"
            style={{
              backgroundImage: "radial-gradient(rgba(255,255,255,0.14) 1px, transparent 1px)",
              backgroundSize: "26px 26px",
            }}
          />
          <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-[#e8b88a]/25 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-20 left-10 h-56 w-56 rounded-full bg-white/10 blur-3xl" />

          <div className="relative flex flex-wrap items-center justify-between gap-6">
            <div className="max-w-[560px]">
              <h1 className="font-serif text-[34px] font-bold leading-tight sm:text-[40px]">
                Categories Management
              </h1>
              <p className="mt-3 text-[16px] leading-relaxed text-white/80">
                Organize and manage the topics of your blog.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/admin/dashboard"
                className="rounded-full border border-white/40 bg-white/10 px-6 py-3 text-[14px] font-semibold text-white backdrop-blur-sm transition-all hover:-translate-y-0.5 hover:bg-white/20"
              >
                ← Dashboard
              </Link>
              <button
                type="button"
                onClick={openCreate}
                className="group inline-flex items-center gap-3 rounded-full bg-white py-2 pl-6 pr-2 text-[14px] font-bold text-[#1f3d34] shadow-[0_18px_32px_-16px_rgba(0,0,0,0.55)] transition-all hover:-translate-y-0.5 hover:bg-[#fbf6ec]"
              >
                Add Category
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#1f3d34] text-white transition-transform group-hover:rotate-90">
                  <PlusIcon />
                </span>
              </button>
            </div>
          </div>
        </section>

        {/* Stats */}
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {stats.map((s) => (
            <div
              key={s.title}
              className="flex items-center justify-between rounded-3xl border border-[#e5eae3] bg-white p-6 shadow-[0_14px_34px_-24px_rgba(31,61,52,0.35)]"
            >
              <div>
                <p className="text-sm font-medium text-[#829087]">{s.title}</p>
                <p className="mt-3 font-serif text-[38px] font-bold leading-none text-[#1f3d34]">
                  {loading || loadError ? "—" : s.value}
                </p>
              </div>
              <span
                className="flex h-14 w-14 items-center justify-center rounded-2xl"
                style={{ background: s.tint, color: s.color }}
              >
                {s.icon}
              </span>
            </div>
          ))}
        </div>

        {/* Table card */}
        <section className="mt-6 overflow-hidden rounded-3xl border border-[#e5eae3] bg-white shadow-[0_14px_34px_-24px_rgba(31,61,52,0.35)]">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#edf0eb] px-6 py-5">
            <div>
              <h2 className="font-serif text-[22px] font-bold text-[#1f3d34]">All Categories</h2>
              <p className="mt-1 text-xs text-[#929e95]">Your blog category collection</p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="relative">
                <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#89968d]">
                  <SearchIcon />
                </span>
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search categories"
                  className="w-[230px] rounded-full border border-[#dce5dc] bg-[#f8faf7] py-2.5 pl-11 pr-4 text-[14px] outline-none transition-all placeholder:text-[#9aa8a1] focus:border-[#6f9a86] focus:ring-4 focus:ring-[#6f9a86]/20"
                />
              </div>

              <div className="flex rounded-full bg-[#f0f5ef] p-1">
                {(["all", "active", "hidden"] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setFilter(f)}
                    className={`rounded-full px-4 py-1.5 text-[13px] font-semibold capitalize transition-all ${
                      filter === f
                        ? "bg-gradient-to-b from-[#3f6b5a] to-[#1f3d34] text-white shadow-md"
                        : "text-[#52745e] hover:text-[#1f3d34]"
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left">
              <thead className="bg-[#f8faf7]">
                <tr className="text-xs font-semibold tracking-wider text-[#849187]">
                  <th className="px-6 py-4">CATEGORY NAME</th>
                  <th className="px-6 py-4">SLUG</th>
                  <th className="px-6 py-4">ARTICLES</th>
                  <th className="px-6 py-4">STATUS</th>
                  <th className="px-6 py-4 text-right">ACTIONS</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#edf0eb]">
                {/* Loading */}
                {loading &&
                  [0, 1, 2, 3].map((n) => (
                    <tr key={n}>
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-4">
                          <div className="h-11 w-11 animate-pulse rounded-2xl bg-[#edf2ee]" />
                          <div className="h-4 w-40 animate-pulse rounded-full bg-[#edf2ee]" />
                        </div>
                      </td>
                      <td className="px-6 py-5">
                        <div className="h-4 w-28 animate-pulse rounded-full bg-[#edf2ee]" />
                      </td>
                      <td className="px-6 py-5">
                        <div className="h-4 w-10 animate-pulse rounded-full bg-[#edf2ee]" />
                      </td>
                      <td className="px-6 py-5">
                        <div className="h-7 w-20 animate-pulse rounded-full bg-[#edf2ee]" />
                      </td>
                      <td className="px-6 py-5">
                        <div className="ml-auto h-9 w-20 animate-pulse rounded-full bg-[#edf2ee]" />
                      </td>
                    </tr>
                  ))}

                {/* Error */}
                {!loading && loadError && (
                  <tr>
                    <td colSpan={5} className="px-6 py-16 text-center">
                      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#fdf0ee] text-[#a14a3b]">
                        <AlertIcon />
                      </div>
                      <p className="mt-4 text-sm font-bold text-[#385243]">Could not load categories</p>
                      <p className="mx-auto mt-2 max-w-sm text-xs leading-5 text-[#929e95]">{loadError}</p>
                      <button
                        type="button"
                        onClick={reload}
                        className="mt-5 rounded-full bg-gradient-to-b from-[#3f6b5a] to-[#1f3d34] px-6 py-2.5 text-[13px] font-bold text-white shadow-md transition-all hover:-translate-y-0.5"
                      >
                        Retry
                      </button>
                    </td>
                  </tr>
                )}

                {/* Empty */}
                {!loading && !loadError && filtered.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-6 py-16 text-center">
                      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#edf4ee] text-[#62836b]">
                        <TagIcon />
                      </div>
                      <p className="mt-4 text-sm font-bold text-[#385243]">
                        {categories.length === 0 ? "No categories yet" : "No categories match your search"}
                      </p>
                      <p className="mx-auto mt-2 max-w-sm text-xs leading-5 text-[#929e95]">
                        {categories.length === 0
                          ? "Create your first category to start organizing your blog posts."
                          : "Try a different search term or filter."}
                      </p>
                      {categories.length === 0 && (
                        <button
                          type="button"
                          onClick={openCreate}
                          className="mt-5 rounded-full bg-gradient-to-b from-[#3f6b5a] to-[#1f3d34] px-6 py-2.5 text-[13px] font-bold text-white shadow-md transition-all hover:-translate-y-0.5"
                        >
                          Add Category
                        </button>
                      )}
                    </td>
                  </tr>
                )}

                {/* Rows */}
                {!loading &&
                  !loadError &&
                  filtered.map((c) => {
                    const [bg, fg] = colorFor(c.name);
                    return (
                      <tr key={c.id} className="transition-colors hover:bg-[#f8faf7]">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-4">
                            <span
                              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl font-serif text-[18px] font-bold"
                              style={{ background: bg, color: fg }}
                            >
                              {c.name.charAt(0).toUpperCase()}
                            </span>
                            <div className="min-w-0">
                              <p className="font-semibold text-[#1f3d34]">{c.name}</p>
                              {c.description && (
                                <p className="mt-0.5 max-w-[280px] truncate text-xs text-[#929e95]">
                                  {c.description}
                                </p>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="rounded-lg bg-[#f0f5ef] px-2.5 py-1 font-mono text-[13px] text-[#52745e]">
                            /{c.slug}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <span className="rounded-full bg-[#f6ece1] px-3 py-1 text-[13px] font-bold text-[#b9825a]">
                            {c.articleCount}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <span
                            className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-[12px] font-bold capitalize ${
                              c.status === "active"
                                ? "bg-[#e4f1e8] text-[#3f6b5a]"
                                : "bg-[#f1ede6] text-[#8a7a66]"
                            }`}
                          >
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${
                                c.status === "active" ? "bg-[#6f9a86]" : "bg-[#b5a893]"
                              }`}
                            />
                            {c.status}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => openEdit(c)}
                              aria-label={`Edit ${c.name}`}
                              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#dce5dc] text-[#52745e] transition-all hover:border-[#3f6b5a] hover:bg-[#3f6b5a] hover:text-white"
                            >
                              <EditIcon />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(c)}
                              aria-label={`Delete ${c.name}`}
                              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#f1d3cd] text-[#a14a3b] transition-all hover:border-[#a14a3b] hover:bg-[#a14a3b] hover:text-white"
                            >
                              <TrashIcon />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* Add / Edit modal */}
      {modal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#16322a]/50 p-4 backdrop-blur-sm"
          onClick={closeModal}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={modal.mode === "edit" ? "Edit category" : "Add category"}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[520px] rounded-[28px] bg-white p-7 shadow-2xl sm:p-8"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="font-serif text-[28px] font-bold text-[#1f3d34]">
                  {modal.mode === "edit" ? "Edit Category" : "Add Category"}
                </h3>
                <div className="mt-3 h-1 w-12 rounded-full bg-[#e8b88a]" />
              </div>
              <button
                type="button"
                onClick={closeModal}
                aria-label="Close"
                className="flex h-10 w-10 items-center justify-center rounded-full text-[#5d6d66] transition-colors hover:bg-[#f0f5ef]"
              >
                <XIcon />
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-6 space-y-5" noValidate>
              <div>
                <label htmlFor="cat-name" className="mb-2 block text-[14px] font-semibold">
                  Category name
                </label>
                <input
                  id="cat-name"
                  type="text"
                  value={form.name}
                  onChange={(e) => onNameChange(e.target.value)}
                  placeholder="e.g. Mental Wellness"
                  className={inputCls}
                  autoFocus
                />
              </div>

              <div>
                <label htmlFor="cat-slug" className="mb-2 block text-[14px] font-semibold">
                  Slug
                </label>
                <div className="relative">
                  <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 font-mono text-[15px] text-[#9aa8a1]">
                    /
                  </span>
                  <input
                    id="cat-slug"
                    type="text"
                    value={form.slug}
                    onChange={(e) => {
                      setSlugTouched(true);
                      setForm((f) => ({ ...f, slug: slugify(e.target.value) }));
                    }}
                    placeholder="mental-wellness"
                    className={`${inputCls} pl-8 font-mono`}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="cat-desc" className="mb-2 block text-[14px] font-semibold">
                  Description <span className="font-normal text-[#9aa8a1]">(optional)</span>
                </label>
                <textarea
                  id="cat-desc"
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                  placeholder="A short line about this category"
                  className={`${inputCls} resize-none`}
                />
              </div>

              <div>
                <p className="mb-2 text-[14px] font-semibold">Status</p>
                <div className="flex w-fit rounded-full bg-[#f0f5ef] p-1">
                  {(["active", "hidden"] as const).map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setForm((f) => ({ ...f, status: s }))}
                      className={`rounded-full px-6 py-2 text-[13px] font-semibold capitalize transition-all ${
                        form.status === s
                          ? "bg-gradient-to-b from-[#3f6b5a] to-[#1f3d34] text-white shadow-md"
                          : "text-[#52745e]"
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              {formError && (
                <div
                  role="alert"
                  className="rounded-2xl border border-[#f1d3cd] bg-[#fdf0ee] px-4 py-3 text-[14px] font-medium text-[#a14a3b]"
                >
                  {formError}
                </div>
              )}

              <div className="flex flex-wrap justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="rounded-full border border-[#dce5dc] px-6 py-3 text-[14px] font-semibold text-[#52745e] transition-colors hover:bg-[#f0f5ef] disabled:opacity-60"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-full bg-gradient-to-b from-[#3f6b5a] to-[#1f3d34] px-8 py-3 text-[14px] font-bold text-white shadow-[0_16px_28px_-14px_rgba(31,61,52,0.8)] ring-1 ring-inset ring-white/15 transition-all hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-70 disabled:hover:translate-y-0"
                >
                  {saving ? "Saving..." : modal.mode === "edit" ? "Save Changes" : "Add Category"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete modal */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#16322a]/50 p-4 backdrop-blur-sm"
          onClick={() => !deleting && setDeleteTarget(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Delete category"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[440px] rounded-[28px] bg-white p-8 text-center shadow-2xl"
          >
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#fdf0ee] text-[#a14a3b]">
              <AlertIcon />
            </div>
            <h3 className="mt-5 font-serif text-[26px] font-bold text-[#1f3d34]">Delete category?</h3>
            <p className="mt-3 text-[15px] leading-relaxed text-[#5d6d66]">
              <span className="font-semibold text-[#1f3d34]">{deleteTarget.name}</span> will be removed. This
              action cannot be undone.
            </p>
            <div className="mt-7 flex justify-center gap-3">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                disabled={deleting}
                className="rounded-full border border-[#dce5dc] px-6 py-3 text-[14px] font-semibold text-[#52745e] transition-colors hover:bg-[#f0f5ef] disabled:opacity-60"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDelete}
                disabled={deleting}
                className="rounded-full bg-gradient-to-b from-[#c0614c] to-[#a14a3b] px-7 py-3 text-[14px] font-bold text-white shadow-[0_16px_28px_-14px_rgba(161,74,59,0.8)] transition-all hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-70 disabled:hover:translate-y-0"
              >
                {deleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div
          role="status"
          className={`fixed bottom-6 right-6 z-[60] rounded-2xl px-6 py-4 text-[14px] font-semibold text-white shadow-2xl ${
            toast.type === "success" ? "bg-[#1f3d34]" : "bg-[#a14a3b]"
          }`}
        >
          {toast.message}
        </div>
      )}
    </div>
  );
}