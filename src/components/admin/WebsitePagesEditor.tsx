"use client";

import { useEffect, useState } from "react";
import {
  DEFAULT_EDITORIAL_PAGES,
  EDITORIAL_PAGE_LABELS,
  type EditorialPageContent,
  type EditorialPageSection,
  type EditorialPageSlug,
} from "@/lib/editorial-page-content";

type Pages = Record<EditorialPageSlug, EditorialPageContent>;

const SLUGS: EditorialPageSlug[] = [
  "about",
  "write-a-story",
  "privacy-policy",
];

const inputClass =
  "w-full rounded-2xl border border-[#dce5dc] bg-white px-4 py-3 text-[14px] leading-relaxed text-[#22312c] outline-none transition focus:border-[#6f9a86] focus:ring-4 focus:ring-[#6f9a86]/15";

const buttonClass =
  "rounded-full border border-[#dce5dc] px-4 py-2 text-[12px] font-semibold text-[#52745e] transition hover:bg-[#eaf2ec] disabled:cursor-not-allowed disabled:opacity-50";

async function sendRequest(
  method: "GET" | "PUT",
  body?: unknown,
) {
  const response = await fetch("/api/admin/page-content", {
    method,
    cache: "no-store",
    headers: { "Content-Type": "application/json" },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(
      typeof data?.error === "string"
        ? data.error
        : "Something went wrong. Please try again.",
    );
  }

  return data;
}

export default function WebsitePagesEditor() {
  const [pages, setPages] = useState<Pages>(DEFAULT_EDITORIAL_PAGES);
  const [active, setActive] = useState<EditorialPageSlug>("about");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error">("success");

  useEffect(() => {
    let alive = true;

    async function load() {
      try {
        const data = await sendRequest("GET");

        if (alive && data.pages) {
          setPages({
            ...DEFAULT_EDITORIAL_PAGES,
            ...data.pages,
          });
        }
      } catch (error) {
        if (alive) {
          setMessage(
            error instanceof Error
              ? error.message
              : "Could not load page content.",
          );
          setMessageType("error");
        }
      } finally {
        if (alive) setLoading(false);
      }
    }

    void load();

    return () => {
      alive = false;
    };
  }, []);

  const current = pages[active];

  function updatePage(
    patch: Partial<EditorialPageContent>,
  ) {
    setPages((previous) => ({
      ...previous,
      [active]: {
        ...previous[active],
        ...patch,
      },
    }));
    setMessage("");
  }

  function updateSection(
    sectionIndex: number,
    patch: Partial<EditorialPageSection>,
  ) {
    const sections = current.sections.map((section, index) =>
      index === sectionIndex ? { ...section, ...patch } : section,
    );

    updatePage({ sections });
  }

  function updateParagraph(
    sectionIndex: number,
    paragraphIndex: number,
    value: string,
  ) {
    const sections = current.sections.map((section, index) => {
      if (index !== sectionIndex) return section;

      const paragraphs = section.paragraphs.map((paragraph, pIndex) =>
        pIndex === paragraphIndex ? value : paragraph,
      );

      return { ...section, paragraphs };
    });

    updatePage({ sections });
  }

  function addSection() {
    updatePage({
      sections: [
        ...current.sections,
        { heading: "New section", paragraphs: [""] },
      ],
    });
  }

  function removeSection(sectionIndex: number) {
    updatePage({
      sections: current.sections.filter(
        (_, index) => index !== sectionIndex,
      ),
    });
  }

  function addParagraph(sectionIndex: number) {
    const sections = current.sections.map((section, index) =>
      index === sectionIndex
        ? { ...section, paragraphs: [...section.paragraphs, ""] }
        : section,
    );

    updatePage({ sections });
  }

  function removeParagraph(
    sectionIndex: number,
    paragraphIndex: number,
  ) {
    const sections = current.sections.map((section, index) =>
      index === sectionIndex
        ? {
            ...section,
            paragraphs: section.paragraphs.filter(
              (_, pIndex) => pIndex !== paragraphIndex,
            ),
          }
        : section,
    );

    updatePage({ sections });
  }

  function resetCurrentPage() {
    setPages((previous) => ({
      ...previous,
      [active]: structuredClone(DEFAULT_EDITORIAL_PAGES[active]),
    }));

    setMessage("Default content restored in the editor. Save to publish it.");
    setMessageType("success");
  }

  async function saveCurrentPage() {
    if (saving) return;

    if (!current.title.trim()) {
      setMessage("Please enter a page title before saving.");
      setMessageType("error");
      return;
    }

    setSaving(true);
    setMessage("");

    try {
      const data = await sendRequest("PUT", {
        slug: active,
        content: current,
      });

      setPages((previous) => ({
        ...previous,
        [active]: data.content,
      }));

      setMessage(`${EDITORIAL_PAGE_LABELS[active]} saved successfully.`);
      setMessageType("success");
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Could not save this page.",
      );
      setMessageType("error");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="rounded-2xl border border-[#e5eae3] bg-[#fbfcfa] p-6 text-sm text-[#718078]">
        Loading website page content...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-[#dfe7e1] bg-[#f7f9f6] p-4">
        <p className="text-[13px] leading-relaxed text-[#65756d]">
          Edit each public page below. Changes are published only after you
          select Save Changes. Use Markdown links in paragraphs:
          {" "}
          <code className="rounded bg-white px-1.5 py-1 text-[#3f6b5a]">
            [link text](/contact)
          </code>
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {SLUGS.map((slug) => (
          <button
            key={slug}
            type="button"
            onClick={() => {
              setActive(slug);
              setMessage("");
            }}
            className={`rounded-full px-5 py-2.5 text-[13px] font-semibold transition ${
              active === slug
                ? "bg-[#1f3d34] text-white shadow-md"
                : "border border-[#dce5dc] bg-white text-[#52745e] hover:bg-[#eaf2ec]"
            }`}
          >
            {EDITORIAL_PAGE_LABELS[slug]}
          </button>
        ))}
      </div>

      <div className="space-y-5 rounded-2xl border border-[#e5eae3] bg-[#fbfcfa] p-5 sm:p-6">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#9aa69e]">
            Page introduction
          </p>
          <h3 className="mt-1 font-serif text-xl font-bold text-[#1f3d34]">
            {EDITORIAL_PAGE_LABELS[active]}
          </h3>
        </div>

        <div>
          <label className="mb-2 block text-[13px] font-semibold text-[#22312c]" htmlFor="page-eyebrow">
            Eyebrow
          </label>
          <input
            id="page-eyebrow"
            maxLength={160}
            value={current.eyebrow}
            onChange={(event) => updatePage({ eyebrow: event.target.value })}
            className={inputClass}
          />
        </div>

        <div>
          <label className="mb-2 block text-[13px] font-semibold text-[#22312c]" htmlFor="page-title">
            Page title
          </label>
          <input
            id="page-title"
            maxLength={240}
            value={current.title}
            onChange={(event) => updatePage({ title: event.target.value })}
            className={inputClass}
          />
        </div>

        <div>
          <label className="mb-2 block text-[13px] font-semibold text-[#22312c]" htmlFor="page-intro">
            Intro
          </label>
          <textarea
            id="page-intro"
            rows={4}
            maxLength={3000}
            value={current.intro}
            onChange={(event) => updatePage({ intro: event.target.value })}
            className={`${inputClass} resize-y`}
          />
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-serif text-lg font-bold text-[#1f3d34]">
              Page sections
            </h3>
            <p className="mt-1 text-[12px] text-[#929e95]">
              Edit headings and paragraphs, or add and remove sections.
            </p>
          </div>

          <button
            type="button"
            onClick={addSection}
            className="rounded-full bg-[#eaf2ec] px-4 py-2.5 text-[12px] font-bold text-[#3f6b5a] transition hover:bg-[#dceadf]"
          >
            + Add Section
          </button>
        </div>

        {current.sections.map((section, sectionIndex) => (
          <div
            key={sectionIndex}
            className="space-y-4 rounded-2xl border border-[#e5eae3] bg-white p-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#9aa69e]">
                Section {String(sectionIndex + 1).padStart(2, "0")}
              </span>

              <button
                type="button"
                onClick={() => removeSection(sectionIndex)}
                className="text-[12px] font-semibold text-[#a14a3b] hover:underline"
              >
                Remove section
              </button>
            </div>

            <div>
              <label
                className="mb-2 block text-[13px] font-semibold text-[#22312c]"
                htmlFor={`section-heading-${sectionIndex}`}
              >
                Section heading
              </label>
              <input
                id={`section-heading-${sectionIndex}`}
                maxLength={160}
                value={section.heading}
                onChange={(event) =>
                  updateSection(sectionIndex, {
                    heading: event.target.value,
                  })
                }
                className={inputClass}
              />
            </div>

            <div className="space-y-3">
              {section.paragraphs.map((paragraph, paragraphIndex) => (
                <div key={paragraphIndex}>
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <label
                      className="text-[12px] font-semibold text-[#65756d]"
                      htmlFor={`section-${sectionIndex}-paragraph-${paragraphIndex}`}
                    >
                      Paragraph {paragraphIndex + 1}
                    </label>

                    <button
                      type="button"
                      onClick={() =>
                        removeParagraph(sectionIndex, paragraphIndex)
                      }
                      className="text-[11px] font-semibold text-[#a14a3b] hover:underline"
                    >
                      Remove
                    </button>
                  </div>

                  <textarea
                    id={`section-${sectionIndex}-paragraph-${paragraphIndex}`}
                    rows={4}
                    maxLength={6000}
                    value={paragraph}
                    onChange={(event) =>
                      updateParagraph(
                        sectionIndex,
                        paragraphIndex,
                        event.target.value,
                      )
                    }
                    className={`${inputClass} resize-y`}
                  />
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() => addParagraph(sectionIndex)}
              className={buttonClass}
            >
              + Add Paragraph
            </button>
          </div>
        ))}

        {current.sections.length === 0 && (
          <div className="rounded-2xl border border-dashed border-[#cbd9ce] p-8 text-center text-sm text-[#718078]">
            No sections yet. Use Add Section to create one.
          </div>
        )}
      </div>

      {message && (
        <div
          role="status"
          className={`rounded-2xl px-4 py-3 text-[13px] font-semibold ${
            messageType === "success"
              ? "border border-[#d6e8d9] bg-[#edf6ee] text-[#315e42]"
              : "border border-[#f0d5d0] bg-[#fdf0ee] text-[#a14a3b]"
          }`}
        >
          {message}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#edf0eb] pt-5">
        <button
          type="button"
          onClick={resetCurrentPage}
          disabled={saving}
          className="rounded-full border border-[#dce5dc] px-5 py-2.5 text-[13px] font-semibold text-[#65756d] transition hover:bg-[#f5f7f3] disabled:opacity-50"
        >
          Reset to Default
        </button>

        <button
          type="button"
          onClick={saveCurrentPage}
          disabled={saving}
          className="rounded-full bg-gradient-to-b from-[#3f6b5a] to-[#1f3d34] px-7 py-3 text-[13px] font-bold text-white shadow-md transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </div>
    </div>
  );
}
