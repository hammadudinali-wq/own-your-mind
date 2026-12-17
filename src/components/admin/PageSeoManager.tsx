"use client";

import { useEffect, useState } from "react";

type PageSeo = {
  title: string;
  description: string;
  canonicalUrl: string;
};

const pages = [
  { path: "/", label: "Homepage", group: "Main Pages" },
  { path: "/about", label: "About Us", group: "Main Pages" },
  { path: "/contact", label: "Contact Us", group: "Main Pages" },
  { path: "/write-for-us-mental-health", label: "Write for Us", group: "Main Pages" },
  { path: "/privacy-policy", label: "Privacy Policy", group: "Main Pages" },
  { path: "/categories/anxiety", label: "Anxiety", group: "Categories" },
  { path: "/categories/symptoms", label: "Symptoms", group: "Categories" },
  { path: "/categories/treatments", label: "Treatments", group: "Categories" },
  { path: "/categories/therapy", label: "Therapy", group: "Categories" },
];

const emptySeo: PageSeo = {
  title: "",
  description: "",
  canonicalUrl: "",
};

const inputClass =
  "w-full rounded-xl border border-[#dce5dc] bg-white px-4 py-3 text-sm text-[#22312c] outline-none transition placeholder:text-[#a0aaa3] focus:border-[#6f9a86] focus:ring-4 focus:ring-[#6f9a86]/10";

export default function PageSeoManager() {
  const [selectedPath, setSelectedPath] = useState("/");
  const [records, setRecords] = useState<Record<string, PageSeo>>({});
  const [seo, setSeo] = useState<PageSeo>(emptySeo);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error">("success");

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const response = await fetch("/api/admin/page-seo", {
          cache: "no-store",
        });
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Could not load page SEO.");
        }

        if (active) {
          setRecords(data.pageSeo || {});
        }
      } catch (error) {
        if (active) {
          setMessage(
            error instanceof Error ? error.message : "Could not load page SEO.",
          );
          setMessageType("error");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void load();

    return () => {
      active = false;
    };
  }, []);


  const handlePageChange = (path: string) => {
    setSelectedPath(path);
    setSeo(
      records[path] || {
        ...emptySeo,
        canonicalUrl: `https://ownyourminds.com${path}`,
      },
    );
    setMessage("");
  };
  async function savePageSeo() {
    if (saving) return;

    setSaving(true);
    setMessage("");

    try {
      const response = await fetch("/api/admin/page-seo", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          path: selectedPath,
          ...seo,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not save page SEO.");
      }

      setRecords((current) => ({
        ...current,
        [selectedPath]: data.seo,
      }));

      setMessage("SEO settings saved successfully.");
      setMessageType("success");
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Could not save page SEO.",
      );
      setMessageType("error");
    } finally {
      setSaving(false);
    }
  }

  const selectedPage = pages.find((page) => page.path === selectedPath);

  return (
    <section className="mt-8 rounded-2xl border border-[#dce5dc] bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-6">
        <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.16em] text-[#6f9a86]">
          Search appearance
        </p>
        <h3 className="text-xl font-bold text-[#1f3d34]">
          Individual Page SEO
        </h3>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-[#718078]">
          Choose a page, update how it appears in search engines, and save.
          Each page has its own SEO settings.
        </p>
      </div>

      {loading ? (
        <div className="rounded-xl bg-[#f7f9f6] p-5 text-sm text-[#718078]">
          Loading SEO settings...
        </div>
      ) : (
        <div className="space-y-6">
          <div className="rounded-xl bg-[#f7f9f6] p-4">
            <label
              htmlFor="pageSeoSelect"
              className="mb-2 block text-sm font-semibold text-[#354b39]"
            >
              1. Choose the page
            </label>

            <select
              id="pageSeoSelect"
              value={selectedPath}
              onChange={(event) => handlePageChange(event.target.value)}
              className={inputClass}
            >
              <optgroup label="Main Pages">
                {pages
                  .filter((page) => page.group === "Main Pages")
                  .map((page) => (
                    <option key={page.path} value={page.path}>
                      {page.label} â€” {page.path}
                    </option>
                  ))}
              </optgroup>

              <optgroup label="Category Pages">
                {pages
                  .filter((page) => page.group === "Categories")
                  .map((page) => (
                    <option key={page.path} value={page.path}>
                      {page.label} â€” {page.path}
                    </option>
                  ))}
              </optgroup>
            </select>

            <p className="mt-2 text-xs text-[#89958d]">
              Selected: {selectedPage?.label} ({selectedPath})
            </p>
          </div>

          <div className="space-y-5">
            <div>
              <div className="mb-2 flex items-center justify-between gap-3">
                <label
                  htmlFor="pageSeoTitle"
                  className="text-sm font-semibold text-[#354b39]"
                >
                  2. Meta Title
                </label>
                <span className="text-xs text-[#929e95]">
                  {seo.title.length}/70
                </span>
              </div>

              <input
                id="pageSeoTitle"
                maxLength={70}
                value={seo.title}
                onChange={(event) =>
                  setSeo((current) => ({
                    ...current,
                    title: event.target.value,
                  }))
                }
                placeholder="Enter a clear title for search results"
                className={inputClass}
              />
              <p className="mt-2 text-xs text-[#89958d]">
                This is the title people may see in Google search results.
              </p>
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between gap-3">
                <label
                  htmlFor="pageSeoDescription"
                  className="text-sm font-semibold text-[#354b39]"
                >
                  3. Meta Description
                </label>
                <span className="text-xs text-[#929e95]">
                  {seo.description.length}/160
                </span>
              </div>

              <textarea
                id="pageSeoDescription"
                rows={4}
                maxLength={160}
                value={seo.description}
                onChange={(event) =>
                  setSeo((current) => ({
                    ...current,
                    description: event.target.value,
                  }))
                }
                placeholder="Write a short summary describing this page..."
                className={`${inputClass} resize-y`}
              />
              <p className="mt-2 text-xs text-[#89958d]">
                Briefly explain what visitors will find on this page.
              </p>
            </div>

            <div>
              <label
                htmlFor="pageSeoCanonical"
                className="mb-2 block text-sm font-semibold text-[#354b39]"
              >
                4. Canonical URL
              </label>

              <input
                id="pageSeoCanonical"
                type="url"
                value={seo.canonicalUrl}
                onChange={(event) =>
                  setSeo((current) => ({
                    ...current,
                    canonicalUrl: event.target.value,
                  }))
                }
                placeholder="https://ownyourminds.com/your-page"
                className={inputClass}
              />
              <p className="mt-2 text-xs text-[#89958d]">
                The preferred permanent URL of this page. Your website domain
                is already filled in automatically.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 border-t border-[#edf0eb] pt-5">
            <button
              type="button"
              onClick={savePageSeo}
              disabled={saving}
              className="rounded-xl bg-[#1f3d34] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#152c25] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save SEO Settings"}
            </button>

            {message && (
              <p
                role="status"
                className={`text-sm ${
                  messageType === "error" ? "text-red-600" : "text-[#28734d]"
                }`}
              >
                {message}
              </p>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
