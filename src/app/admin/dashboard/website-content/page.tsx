"use client";

import { useEffect, useState } from "react";

type SeoSlug = "about" | "write-for-us" | "privacy-policy";
type SeoFields = { seoTitle: string; metaDescription: string; canonicalUrl: string };
const seoDefaults: Record<SeoSlug, SeoFields> = {
  about: {
    seoTitle: "About Us | OWN YOUR MIND",
    metaDescription: "Learn about the mission, vision and approach of OWN YOUR MIND.",
    canonicalUrl: "https://ownyourminds.com/about"
  },
  "write-for-us": {
    seoTitle: "Mental Health Write for Us – Submit Your Guest Post | OwnYourMinds",
    metaDescription: "Looking for a mental health write for us page? OwnYourMinds accepts guest posts on anxiety, symptoms, therapy, and treatment. Read the rules and send your article.",
    canonicalUrl: "https://ownyourminds.com/write-for-us-mental-health"
  },
  "privacy-policy": {
    seoTitle: "Privacy Policy | OWN YOUR MIND",
    metaDescription: "Learn how OWN YOUR MIND handles information and respects your privacy.",
    canonicalUrl: "https://ownyourminds.com/privacy-policy"
  }
};

type HeadingItem = {
  id: string;
  page: string;
  section: string;
  text: string;
};

const starterHeadings: HeadingItem[] = [
  { id: "home-hero-main", page: "Homepage", section: "Hero main heading", text: "Just Breathe And Relax..." },
  { id: "home-feeling", page: "Homepage", section: "Feeling section", text: "How Are You Feeling Today?" },
  { id: "home-podcasts", page: "Homepage", section: "Podcasts and Webinars", text: "Podcasts & Webinars" },
  { id: "home-freebies", page: "Homepage", section: "Freebies section", text: "Tools to Support Your Growth" },
  { id: "home-support", page: "Homepage", section: "Support section", text: "We Are Here For You" },
  { id: "home-therapy", page: "Homepage", section: "Therapy Resources", text: "Therapy Resources" },
  { id: "home-stories", page: "Homepage", section: "Personal Stories", text: "Stories of Hope" },
  { id: "home-footer-read", page: "Homepage", section: "Footer - Find your next read", text: "Find your next read" },
  { id: "home-footer-help", page: "Homepage", section: "Footer - Helpful resources", text: "Helpful resources" },
  { id: "home-footer-newsletter", page: "Homepage", section: "Footer - Newsletter", text: "A little calm in your inbox." },

  { id: "blogs-title", page: "Blogs", section: "Main heading", text: "Stories & Ideas for a Calmer Mind" },
  { id: "blogs-continue", page: "Blogs", section: "Continue reading section", text: "Continue Your Journey" },

  { id: "categories-title", page: "Categories", section: "Main heading", text: "Explore Categories" },
  { id: "categories-browse", page: "Categories", section: "Browse section", text: "Browse By Categories" },

  { id: "category-anxiety-title", page: "Anxiety", section: "Main heading", text: "Anxiety" },
  { id: "category-symptoms-title", page: "Symptoms", section: "Main heading", text: "Symptoms" },
  { id: "category-treatments-title", page: "Treatments", section: "Main heading", text: "Treatments" },
  { id: "category-therapy-title", page: "Therapy", section: "Main heading", text: "Therapy" },

  { id: "freebies-title", page: "Freebies", section: "Main heading", text: "Free Tools for a Better You." },
  { id: "freebies-collection", page: "Freebies", section: "Collection heading", text: "The Freebies Collection" },
  { id: "freebies-empty", page: "Freebies", section: "Empty state", text: "Something valuable is on its way." },

  { id: "podcasts-watch", page: "Podcasts", section: "Watch episode heading", text: "Watch this episode" },
  { id: "podcasts-listen", page: "Podcasts", section: "Listen episode heading", text: "Listen to this episode" },

  { id: "webinars-title", page: "Webinars", section: "Main heading", text: "Webinars" },

  { id: "stories-title", page: "Personal Stories", section: "Main heading", text: "Every story has the power to inspire." },
  { id: "stories-list", page: "Personal Stories", section: "Stories section", text: "Stories worth sharing" },
  { id: "stories-empty", page: "Personal Stories", section: "Empty state", text: "The first story starts here." },
  { id: "stories-invite", page: "Personal Stories", section: "Story invitation", text: "Someone might need to hear your story." },
  { id: "stories-detail-invite", page: "Personal Stories", section: "Story detail invitation", text: "Have a story of your own?" },

  { id: "about-title", page: "About", section: "Main heading", text: "A space to find yourself." },
  { id: "about-attention", page: "About", section: "Mind attention section", text: "Your mind deserves a little attention." },
  { id: "about-words", page: "About", section: "More than words section", text: "More than just words." },
  { id: "about-perspective", page: "About", section: "Perspective section", text: "Make room for a new perspective." },

  { id: "contact-title", page: "Contact", section: "Main heading", text: "Every thought deserves a voice." },
  { id: "contact-conversation", page: "Contact", section: "Conversation section", text: "Let's start a conversation." },
  { id: "contact-write", page: "Contact", section: "Write to us section", text: "Write to us" },

  { id: "write-story-title", page: "Personal Stories", section: "Write a story page heading", text: "Share your story." },
  { id: "write-story-form", page: "Personal Stories", section: "Story form heading", text: "Tell us your story" }
];

const pages = [
  "Homepage",
  "Blogs",
  "Categories",
  "Anxiety",
  "Symptoms",
  "Treatments",
  "Therapy",
  "Freebies",
  "Podcasts",
  "Webinars",
  "Personal Stories",
  "About",
  "Contact"
];

export default function WebsiteContentManager() {
  const [items, setItems] = useState<HeadingItem[]>(starterHeadings);
  const [page, setPage] = useState("Homepage");
  const [section, setSection] = useState("");
  const [heading, setHeading] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [seoSlug, setSeoSlug] = useState<SeoSlug>("about");
  const [seoPages, setSeoPages] = useState<Record<SeoSlug, SeoFields>>(seoDefaults);
  const [seoSaving, setSeoSaving] = useState(false);

  useEffect(() => {
    let active = true;

    fetch("/api/admin/website-content", { cache: "no-store" })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Unable to load content.");

        if (active && Array.isArray(data.headings)) {
          const saved = data.headings as HeadingItem[];
          const savedIds = new Set(saved.map((item) => item.id));

          const missingDefaults = starterHeadings.filter(
            (item) => !savedIds.has(item.id)
          );

          setItems([...saved, ...missingDefaults]);
        }
      })
      .catch((error) => {
        if (active) setMessage(error.message || "Unable to load content.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/page-content", { cache: "no-store" })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Unable to load SEO settings.");
        if (!active || !data.pages) return;
        setSeoPages({
          about: { ...seoDefaults.about, ...data.pages.about },
          "write-for-us": { ...seoDefaults["write-for-us"], ...data.pages["write-for-us"] },
          "privacy-policy": { ...seoDefaults["privacy-policy"], ...data.pages["privacy-policy"] }
        });
      })
      .catch((error) => {
        if (active) setMessage(error.message || "Unable to load SEO settings.");
      });
    return () => { active = false; };
  }, []);

  function updateSeo(field: keyof SeoFields, value: string) {
    setSeoPages((current) => ({
      ...current,
      [seoSlug]: { ...current[seoSlug], [field]: value }
    }));
  }

  async function saveSeo() {
    setSeoSaving(true);
    setMessage("");
    try {
      const response = await fetch("/api/admin/page-content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug: seoSlug, content: seoPages[seoSlug] })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to save SEO settings.");
      setSeoPages((current) => ({ ...current, [seoSlug]: data.content }));
      setMessage("SEO settings saved successfully.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to save SEO settings.");
    } finally {
      setSeoSaving(false);
    }
  }

  function updateItem(id: string, text: string) {
    setItems((current) =>
      current.map((item) => item.id === id ? { ...item, text } : item)
    );
  }

  function addHeading() {
    if (!section.trim() || !heading.trim()) {
      setMessage("Please enter both a section name and heading text.");
      return;
    }

    const id = `${page}-${section}-${Date.now()}`
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, "-");

    setItems((current) => [
      ...current,
      { id, page, section: section.trim(), text: heading.trim() }
    ]);

    setSection("");
    setHeading("");
    setMessage("Heading added. Select Save All Changes to save your updates.");
  }

  function removeHeading(id: string) {
    setItems((current) => current.filter((item) => item.id !== id));
  }

  async function saveAll() {
    setSaving(true);
    setMessage("");

    try {
      const response = await fetch("/api/admin/website-content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ headings: items })
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to save changes.");

      setMessage(`Successfully saved ${data.count} headings.`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to save changes.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <main className="p-8 text-[#5d6d66]">Loading headings...</main>;
  }

  const visibleItems = items.filter((item) => item.page === page);

  return (
    <main className="min-h-screen bg-[#f7f5ef] p-5 md:p-8">
      <div className="mx-auto max-w-5xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#6f9a86]">
              Website Settings
            </p>
            <h1 className="text-3xl font-semibold text-[#1f3d34]">
              Individual Headings Manager
            </h1>
            <p className="mt-2 text-sm text-[#5d6d66]">
              Manage headings for each page and section individually.
            </p>
          </div>

          <button
            onClick={saveAll}
            disabled={saving}
            className="rounded-lg bg-[#1f3d34] px-6 py-3 text-sm font-semibold text-white disabled:opacity-60"
          >
            {saving ? "Saving..." : "Save All Changes"}
          </button>
        </div>

        {message && (
          <p role="status" className="mb-5 rounded-lg border border-[#dfe7e1] bg-white p-4 text-sm text-[#1f3d34]">
            {message}
          </p>
        )}

        <section className="mb-7 rounded-xl border border-[#dfe7e1] bg-white p-5 md:p-6">
          <h2 className="mb-4 text-lg font-semibold text-[#1f3d34]">
            Add New Heading
          </h2>

          <div className="grid gap-4 md:grid-cols-2">
            <label className="text-sm font-medium text-[#3f6b5a]">
              Page
              <select
                value={page}
                onChange={(e) => setPage(e.target.value)}
                className="mt-2 w-full rounded-lg border border-[#dfe7e1] bg-white p-3 text-[#22312c]"
              >
                {pages.map((value) => <option key={value}>{value}</option>)}
              </select>
            </label>

            <label className="text-sm font-medium text-[#3f6b5a]">
              Section name
              <input
                value={section}
                onChange={(e) => setSection(e.target.value)}
                placeholder="e.g. Hero, Featured Articles"
                className="mt-2 w-full rounded-lg border border-[#dfe7e1] p-3 text-[#22312c]"
              />
            </label>

            <label className="text-sm font-medium text-[#3f6b5a] md:col-span-2">
              Heading text
              <input
                value={heading}
                onChange={(e) => setHeading(e.target.value)}
                placeholder="Enter the exact website heading"
                className="mt-2 w-full rounded-lg border border-[#dfe7e1] p-3 text-[#22312c]"
              />
            </label>
          </div>

          <button
            onClick={addHeading}
            className="mt-4 rounded-lg border border-[#6f9a86] px-5 py-2.5 text-sm font-semibold text-[#1f3d34] hover:bg-[#eaf2ec]"
          >
            Add Heading
          </button>
        </section>

        <div className="mb-5 flex flex-wrap gap-2">
          {pages.map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => setPage(value)}
              className={`rounded-lg border px-3 py-2 text-sm font-medium ${
                page === value
                  ? "border-[#1f3d34] bg-[#1f3d34] text-white"
                  : "border-[#dfe7e1] bg-white text-[#3f6b5a]"
              }`}
            >
              {value}
            </button>
          ))}
        </div>

        <p className="mb-4 text-sm text-[#5d6d66]">
          {page}: {visibleItems.length} headings
        </p>

        <div className="space-y-4">
          {visibleItems.map((item) => (
            <section key={item.id} className="rounded-xl border border-[#dfe7e1] bg-white p-5">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#6f9a86]">
                    {item.page}
                  </p>
                  <h2 className="mt-1 font-semibold text-[#1f3d34]">
                    {item.section}
                  </h2>
                </div>

                <button
                  onClick={() => removeHeading(item.id)}
                  className="text-sm text-red-700 hover:underline"
                >
                  Remove
                </button>
              </div>

              <input
                value={item.text}
                onChange={(e) => updateItem(item.id, e.target.value)}
                maxLength={200}
                className="w-full rounded-lg border border-[#dfe7e1] p-3 text-sm text-[#22312c] outline-none focus:border-[#6f9a86]"
              />
            </section>
          ))}

          {visibleItems.length === 0 && (
            <p className="rounded-xl border border-[#dfe7e1] bg-white p-6 text-sm text-[#5d6d66]">
              No headings have been added for this page yet.
            </p>
          )}
        </div>

        <div className="mt-7 flex justify-end">
          <button
            onClick={saveAll}
            disabled={saving}
            className="rounded-lg bg-[#1f3d34] px-7 py-3 text-sm font-semibold text-white disabled:opacity-60"
          >
            {saving ? "Saving..." : "Save All Changes"}
          </button>
        </div>
      </div>

      <section className="mt-10 rounded-xl border border-[#dfe7e1] bg-white p-5 md:p-6">
        <div className="mb-5">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#6f9a86]">Search appearance</p>
          <h2 className="mt-2 text-xl font-semibold text-[#1f3d34]">SEO Settings</h2>
          <p className="mt-2 text-sm text-[#5d6d66]">Edit the SEO title, meta description and canonical URL for these pages.</p>
        </div>

        <label className="block text-sm font-medium text-[#3f6b5a]">
          Select page
          <select value={seoSlug} onChange={(e) => setSeoSlug(e.target.value as SeoSlug)}
            className="mt-2 w-full rounded-lg border border-[#dfe7e1] bg-white p-3 text-[#22312c]">
            <option value="about">About Us</option>
            <option value="write-for-us">Write for Us</option>
            <option value="privacy-policy">Privacy Policy</option>
          </select>
        </label>

        <div className="mt-5 space-y-4">
          <label className="block text-sm font-medium text-[#3f6b5a]">
            SEO Title
            <input value={seoPages[seoSlug].seoTitle} maxLength={200}
              onChange={(e) => updateSeo("seoTitle", e.target.value)}
              className="mt-2 w-full rounded-lg border border-[#dfe7e1] p-3 text-[#22312c]" />
          </label>

          <label className="block text-sm font-medium text-[#3f6b5a]">
            Meta Description
            <textarea value={seoPages[seoSlug].metaDescription} maxLength={320} rows={4}
              onChange={(e) => updateSeo("metaDescription", e.target.value)}
              className="mt-2 w-full rounded-lg border border-[#dfe7e1] p-3 text-[#22312c]" />
          </label>

          <label className="block text-sm font-medium text-[#3f6b5a]">
            Canonical URL
            <input value={seoPages[seoSlug].canonicalUrl} maxLength={500}
              onChange={(e) => updateSeo("canonicalUrl", e.target.value)}
              placeholder="https://ownyourminds.com/about"
              className="mt-2 w-full rounded-lg border border-[#dfe7e1] p-3 text-[#22312c]" />
          </label>
        </div>

        <button type="button" onClick={saveSeo} disabled={seoSaving}
          className="mt-5 rounded-lg bg-[#1f3d34] px-6 py-3 text-sm font-semibold text-white disabled:opacity-60">
          {seoSaving ? "Saving SEO..." : "Save SEO Settings"}
        </button>
      </section>
    </main>
  );
}

