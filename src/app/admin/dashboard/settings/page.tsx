"use client";

import { useEffect, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import Link from "next/link";
import AccountSecurity from "@/components/admin/AccountSecurity";
import UrlRedirectManager from "@/components/admin/UrlRedirectManager";
import WebsitePagesEditor from "@/components/admin/WebsitePagesEditor";
import PageSeoManager from "@/components/admin/PageSeoManager";

/* ---------- TYPES ---------- */
type Key =
  | "siteName"
  | "tagline"
  | "description"
  | "contactEmail"
  | "canonicalBaseUrl"
  | "googleAnalyticsId"
  | "googleSearchConsoleVerification"
  | "seoTitle"
  | "seoDescription"
  | "robotsTxt"
  | "llmsTxt"
  | "facebook"
  | "instagram"
  | "x"
  | "youtube"
  | "linkedin"
  | "pinterest"
  | "podcastSpotify"
  | "podcastApple"
  | "webinarFacebook"
  | "webinarYouTube";
type Settings = Record<Key, string>;
type FieldErrors = Partial<Record<Key, string>>;
type ToastState = { type: "success" | "error"; message: string } | null;

/* ---------- CONFIG ---------- */
const API = "/api/admin/settings";

const emptySettings: Settings = {
  siteName: "",
  tagline: "",
  description: "",
  contactEmail: "",
  canonicalBaseUrl: "https://ownyourminds.com",
  googleAnalyticsId: "",
  googleSearchConsoleVerification: "",
  seoTitle: "",
  seoDescription: "",
  robotsTxt: ["User-agent: *", "Allow: /", "Disallow: /admin", "Disallow: /api"].join("\n"),
  llmsTxt: `# OWN YOUR MIND

Welcome to OWN YOUR MIND, a website featuring articles, resources, quizzes, podcasts and personal stories about mental and emotional wellbeing.

## Website
- Homepage: /
- Blog articles: /blogs
- Quizzes: /quizzes
- Podcasts: /podcasts
- Personal stories: /personal-stories
- Free resources: /freebies

## Content guidance
Use publicly accessible pages as sources. Respect copyright and attribute content appropriately.
`,
  facebook: "https://www.facebook.com/ownyourminds",
  instagram: "https://www.instagram.com/ownyourmindes/",
  x: "",
  youtube: "",
  linkedin: "",
  pinterest: "https://www.pinterest.com/ownyourminds/",
  podcastSpotify: "",
  podcastApple: "",
  webinarFacebook: "",
  webinarYouTube: "",
};

const socialFields: { key: Key; label: string; placeholder: string }[] = [
  { key: "facebook", label: "Facebook", placeholder: "https://facebook.com/yourpage" },
  { key: "instagram", label: "Instagram", placeholder: "https://instagram.com/yourprofile" },
  { key: "x", label: "X (Twitter)", placeholder: "https://x.com/yourprofile" },
  { key: "youtube", label: "YouTube", placeholder: "https://youtube.com/@yourchannel" },
  { key: "linkedin", label: "LinkedIn", placeholder: "https://linkedin.com/company/yourpage" },
  { key: "pinterest", label: "Pinterest", placeholder: "https://pinterest.com/yourprofile" },
];

const mediaFields: { key: Key; label: string; placeholder: string }[] = [
  {
    key: "podcastSpotify",
    label: "Spotify Podcast",
    placeholder: "https://open.spotify.com/show/your-show",
  },
  {
    key: "podcastApple",
    label: "Apple Podcasts",
    placeholder: "https://podcasts.apple.com/your-show",
  },
  {
    key: "webinarFacebook",
    label: "Facebook Webinar",
    placeholder: "https://facebook.com/your-page",
  },
  {
    key: "webinarYouTube",
    label: "YouTube Webinar",
    placeholder: "https://youtube.com/@your-channel",
  },
];

const navItems = [
  { id: "general", label: "General" },
  { id: "seo", label: "SEO" },
  { id: "robots", label: "Robots.txt" },
  { id: "sitemap", label: "Sitemap.xml" },
  { id: "llms", label: "LLMs.txt" },
  { id: "social", label: "Social Links" },
  { id: "redirects", label: "URL Redirects" },
  { id: "website-pages", label: "Website Pages" },
  { id: "account", label: "Account" },
];

const inputCls =
  "w-full rounded-2xl border bg-white px-4 py-3 text-[15px] text-[#22312c] outline-none transition-all placeholder:text-[#9aa8a1] focus:ring-4";
const inputOk = "border-[#dce5dc] focus:border-[#6f9a86] focus:ring-[#6f9a86]/20";
const inputBad = "border-[#e3a99d] focus:border-[#c0614c] focus:ring-[#c0614c]/15";

/* ---------- HELPERS ---------- */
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

function validate(form: Settings): FieldErrors {
  const errors: FieldErrors = {};

  if (form.siteName.trim().length < 2) {
    errors.siteName = "Please enter a site name (at least 2 characters).";
  }

  if (form.contactEmail.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.contactEmail.trim())) {
    errors.contactEmail = "Please enter a valid email address.";
  }

  if (
    form.googleAnalyticsId.trim() &&
    !/^G-[A-Z0-9]+$/i.test(form.googleAnalyticsId.trim())
  ) {
    errors.googleAnalyticsId = "Enter a valid GA4 Measurement ID, e.g. G-XXXXXXXXXX.";
  }

  if (
    form.googleSearchConsoleVerification.trim() &&
    !/^[A-Za-z0-9_=-]+$/.test(form.googleSearchConsoleVerification.trim())
  ) {
    errors.googleSearchConsoleVerification = "Enter the verification token supplied by Google.";
  }

  for (const field of [...socialFields, ...mediaFields]) {
    const value = form[field.key].trim();
    if (value && !/^https?:\/\/\S+$/i.test(value)) {
      errors[field.key] = "Link must start with http:// or https://";
    }
  }

  const canonicalValue = form.canonicalBaseUrl.trim();

  try {
    const canonicalUrl = new URL(canonicalValue);

    if (
      canonicalUrl.protocol !== "https:" ||
      canonicalUrl.pathname !== "/" ||
      canonicalUrl.search ||
      canonicalUrl.hash ||
      canonicalUrl.username ||
      canonicalUrl.password
    ) {
      errors.canonicalBaseUrl =
        "Enter a valid HTTPS website domain without a path.";
    }
  } catch {
    errors.canonicalBaseUrl =
      "Enter a valid website URL, for example https://example.com.";
  }

  return errors;
}

/* ---------- ICONS ---------- */
function Svg({ children, size = 22 }: { children: ReactNode; size?: number }) {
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

const GlobeIcon = () => (
  <Svg>
    <circle cx="12" cy="12" r="10" />
    <line x1="2" y1="12" x2="22" y2="12" />
    <path d="M12 2a15 15 0 0 1 0 20 15 15 0 0 1 0-20z" />
  </Svg>
);
const SearchIcon = () => (
  <Svg>
    <circle cx="11" cy="11" r="7" />
    <line x1="21" y1="21" x2="16.5" y2="16.5" />
  </Svg>
);
const ShareIcon = () => (
  <Svg>
    <circle cx="18" cy="5" r="3" />
    <circle cx="6" cy="12" r="3" />
    <circle cx="18" cy="19" r="3" />
    <line x1="8.6" y1="13.5" x2="15.4" y2="17.5" />
    <line x1="15.4" y1="6.5" x2="8.6" y2="10.5" />
  </Svg>
);
const ShieldIcon = () => (
  <Svg>
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    <polyline points="9 12 11 14 15 10" />
  </Svg>
);
const AlertIcon = () => (
  <Svg size={26}>
    <circle cx="12" cy="12" r="10" />
    <line x1="12" y1="8" x2="12" y2="12" />
    <line x1="12" y1="16" x2="12.01" y2="16" />
  </Svg>
);

/* ---------- SMALL PIECES ---------- */
function Section({
  id,
  icon,
  tint,
  color,
  title,
  text,
  children,
}: {
  id: string;
  icon: ReactNode;
  tint: string;
  color: string;
  title: string;
  text: string;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      className="scroll-mt-28 rounded-3xl border border-[#e5eae3] bg-white p-6 shadow-[0_14px_34px_-24px_rgba(31,61,52,0.35)] sm:p-8"
    >
      <div className="flex items-center gap-4 border-b border-[#edf0eb] pb-5">
        <span
          className="flex h-12 w-12 items-center justify-center rounded-2xl"
          style={{ background: tint, color }}
        >
          {icon}
        </span>
        <div>
          <h2 className="font-serif text-[24px] font-bold leading-tight text-[#1f3d34]">{title}</h2>
          <p className="mt-1 text-[13px] text-[#929e95]">{text}</p>
        </div>
      </div>
      <div className="mt-6 space-y-5">{children}</div>
    </section>
  );
}

function Field({
  id,
  label,
  hint,
  error,
  counter,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  counter?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-3">
        <label htmlFor={id} className="text-[14px] font-semibold text-[#22312c]">
          {label}
        </label>
        {counter && <span className="text-[12px] font-medium text-[#9aa8a1]">{counter}</span>}
      </div>
      {children}
      {error ? (
        <p className="mt-2 text-[13px] font-medium text-[#a14a3b]">{error}</p>
      ) : (
        hint && <p className="mt-2 text-[13px] text-[#929e95]">{hint}</p>
      )}
    </div>
  );
}

/* ---------- PAGE ---------- */
export default function SettingsPage() {
  const [saved, setSaved] = useState<Settings | null>(null);
  const [form, setForm] = useState<Settings>(emptySettings);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<ToastState>(null);
  const [adminEmail, setAdminEmail] = useState("");

  /* Load settings */
  useEffect(() => {
    let alive = true;

    async function run() {
      try {
        const data = await request<{ settings: Settings }>(API);
        if (!alive) return;
        setSaved(data.settings);
        setForm(data.settings);
        setLoadError("");
      } catch (err) {
        if (!alive) return;
        setLoadError(err instanceof Error ? err.message : "Could not load settings.");
      } finally {
        if (alive) setLoading(false);
      }
    }

    void run();
    return () => {
      alive = false;
    };
  }, [refreshKey]);

  /* Admin email (read-only) */
  useEffect(() => {
    let alive = true;

    async function run() {
      try {
        const res = await fetch("/api/admin/verify", { cache: "no-store" });
        if (!res.ok) return;
        const data: { admin?: { email?: string | null } } = await res.json();
        if (alive) setAdminEmail(data.admin?.email ?? "");
      } catch {
        // Email sirf dikhane ke liye hai, na mile to koi masla nahi
      }
    }

    void run();
    return () => {
      alive = false;
    };
  }, []);

  /* Auto-hide toast */
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  const dirty = saved !== null && JSON.stringify(form) !== JSON.stringify(saved);

  function reload() {
    setLoading(true);
    setLoadError("");
    setRefreshKey((k) => k + 1);
  }

  function update(key: Key, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  }

  function discard() {
    if (!saved) return;
    setForm(saved);
    setErrors({});
  }

  async function handleSave(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!dirty || saving) return;

    const found = validate(form);
    setErrors(found);

    if (Object.keys(found).length > 0) {
      setToast({ type: "error", message: "Please fix the highlighted fields." });
      return;
    }

    setSaving(true);

    try {
      const data = await request<{ settings: Settings }>(API, {
        method: "PUT",
        body: JSON.stringify(form),
      });
      setSaved(data.settings);
      setForm(data.settings);
      setToast({ type: "success", message: "Settings saved." });
    } catch (err) {
      setToast({
        type: "error",
        message: err instanceof Error ? err.message : "Could not save settings.",
      });
    } finally {
      setSaving(false);
    }
  }

  const previewTitle = form.seoTitle.trim() || form.siteName.trim() || "Your site title";
  const previewText =
    form.seoDescription.trim() || form.description.trim() || "Your page description will appear here.";

  return (
    <div className="min-h-screen bg-[#f6f7f3] px-5 py-8 text-[#22312c] sm:px-8 lg:px-10">
      <div className="mx-auto max-w-[1400px]">
        <p className="mb-4 text-xs font-medium text-[#89968d]">OWN YOUR MIND / Dashboard / Settings</p>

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
              <h1 className="font-serif text-[34px] font-bold leading-tight sm:text-[40px]">Settings</h1>
              <p className="mt-3 text-[16px] leading-relaxed text-white/80">
                Manage your site information, search appearance and social links.
              </p>
            </div>
            <Link
              href="/admin/dashboard"
              className="rounded-full border border-white/40 bg-white/10 px-6 py-3 text-[14px] font-semibold text-white backdrop-blur-sm transition-all hover:-translate-y-0.5 hover:bg-white/20"
            >
              ←
            </Link>
          </div>
        </section>

        {/* Loading */}
        {loading && (
          <div className="mt-6 space-y-6">
            {[0, 1, 2].map((n) => (
              <div key={n} className="h-56 animate-pulse rounded-3xl bg-[#e9eee9]" />
            ))}
          </div>
        )}

        {/* Error */}
        {!loading && loadError && (
          <div className="mt-6 rounded-3xl border border-[#e5eae3] bg-white px-6 py-16 text-center shadow-[0_14px_34px_-24px_rgba(31,61,52,0.35)]">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#fdf0ee] text-[#a14a3b]">
              <AlertIcon />
            </div>
            <p className="mt-4 text-sm font-bold text-[#385243]">Could not load settings</p>
            <p className="mx-auto mt-2 max-w-sm text-xs leading-5 text-[#929e95]">{loadError}</p>
            <button
              type="button"
              onClick={reload}
              className="mt-5 rounded-full bg-gradient-to-b from-[#3f6b5a] to-[#1f3d34] px-6 py-2.5 text-[13px] font-bold text-white shadow-md transition-all hover:-translate-y-0.5"
            >
              Retry
            </button>
          </div>
        )}

        {/* Form */}
        {!loading && !loadError && (
          <form onSubmit={handleSave} noValidate className="mt-6 grid gap-6 lg:grid-cols-[230px_1fr]">
            {/* Side nav */}
            <aside className="hidden lg:block">
              <div className="sticky top-28 rounded-3xl border border-[#e5eae3] bg-white p-3 shadow-[0_14px_34px_-24px_rgba(31,61,52,0.35)]">
                <p className="px-4 pb-2 pt-3 text-[10px] font-bold uppercase tracking-[0.25em] text-[#9aa69e]">
                  Sections
                </p>
                {navItems.map((item) => (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    className="block rounded-2xl px-4 py-2.5 text-[14px] font-semibold text-[#52745e] transition-colors hover:bg-[#eaf2ec] hover:text-[#1f3d34]"
                  >
                    {item.label}
                  </a>
                ))}
              </div>
            </aside>

            <div className="min-w-0 space-y-6">
              {/* General */}
              <Section
                id="general"
                icon={<GlobeIcon />}
                tint="#e4f1e8"
                color="#3f6b5a"
                title="General"
                text="The basic details of your website"
              >
                <div className="grid gap-5 md:grid-cols-2">
                  <Field
                    id="siteName"
                    label="Site name"
                    error={errors.siteName}
                    counter={`${form.siteName.length}/60`}
                  >
                    <input
                      id="siteName"
                      type="text"
                      maxLength={60}
                      value={form.siteName}
                      onChange={(e) => update("siteName", e.target.value)}
                      className={`${inputCls} ${errors.siteName ? inputBad : inputOk}`}
                    />
                  </Field>

                  <Field
                    id="tagline"
                    label="Tagline"
                    error={errors.tagline}
                    counter={`${form.tagline.length}/120`}
                  >
                    <input
                      id="tagline"
                      type="text"
                      maxLength={120}
                      value={form.tagline}
                      onChange={(e) => update("tagline", e.target.value)}
                      className={`${inputCls} ${errors.tagline ? inputBad : inputOk}`}
                    />
                  </Field>
                </div>

                <Field
                  id="description"
                  label="Site description"
                  hint="A short line that explains what your blog is about."
                  error={errors.description}
                  counter={`${form.description.length}/300`}
                >
                  <textarea
                    id="description"
                    rows={3}
                    maxLength={300}
                    value={form.description}
                    onChange={(e) => update("description", e.target.value)}
                    className={`${inputCls} resize-none ${errors.description ? inputBad : inputOk}`}
                  />
                </Field>

                <Field
                  id="contactEmail"
                  label="Contact email"
                  hint="Optional. Shown on your Contact page when it is connected."
                  error={errors.contactEmail}
                >
                  <input
                    id="contactEmail"
                    type="email"
                    maxLength={120}
                    value={form.contactEmail}
                    onChange={(e) => update("contactEmail", e.target.value)}
                    placeholder="hello@example.com"
                    className={`${inputCls} ${errors.contactEmail ? inputBad : inputOk}`}
                  />
                </Field>
                <Field
                  id="canonicalBaseUrl"
                  label="Canonical Website URL"
                  hint="Main website domain used for article canonical links and sitemap. Use HTTPS and enter only the domain."
                  error={errors.canonicalBaseUrl}
                >
                  <input
                    id="canonicalBaseUrl"
                    type="url"
                    maxLength={300}
                    value={form.canonicalBaseUrl}
                    onChange={(e) => update("canonicalBaseUrl", e.target.value)}
                    placeholder="https://ownyourminds.com"
                    className={`${inputCls} ${errors.canonicalBaseUrl ? inputBad : inputOk}`}
                  />
                </Field>
              </Section>

              {/* SEO */}
              <Section
                id="seo"
                icon={<SearchIcon />}
                tint="#f6e8d8"
                color="#b9825a"
                title="SEO"
                text="How your site appears in search results"
              >
                <Field
                  id="seoTitle"
                  label="Default SEO title"
                  hint="Around 60 characters works best."
                  error={errors.seoTitle}
                  counter={`${form.seoTitle.length}/70`}
                >
                  <input
                    id="seoTitle"
                    type="text"
                    maxLength={70}
                    value={form.seoTitle}
                    onChange={(e) => update("seoTitle", e.target.value)}
                    className={`${inputCls} ${errors.seoTitle ? inputBad : inputOk}`}
                  />
                </Field>

                <Field
                  id="seoDescription"
                  label="Default SEO description"
                  hint="Around 150 characters works best."
                  error={errors.seoDescription}
                  counter={`${form.seoDescription.length}/160`}
                >
                  <textarea
                    id="seoDescription"
                    rows={3}
                    maxLength={160}
                    value={form.seoDescription}
                    onChange={(e) => update("seoDescription", e.target.value)}
                    className={`${inputCls} resize-none ${errors.seoDescription ? inputBad : inputOk}`}
                  />
                </Field>

                                <PageSeoManager />

                <div className="mb-6 space-y-5">
                  <Field
                    id="googleAnalyticsId"
                    label="Google Analytics Measurement ID"
                    hint="GA4 ID, for example G-XXXXXXXXXX. Leave blank to disable analytics."
                    error={errors.googleAnalyticsId}
                  >
                    <input
                      id="googleAnalyticsId"
                      type="text"
                      maxLength={30}
                      placeholder="G-XXXXXXXXXX"
                      value={form.googleAnalyticsId}
                      onChange={(e) => update("googleAnalyticsId", e.target.value.toUpperCase())}
                      className={`${inputCls} ${errors.googleAnalyticsId ? inputBad : inputOk}`}
                    />
                  </Field>

                  <Field
                    id="googleSearchConsoleVerification"
                    label="Google Search Console Verification Token"
                    hint="Paste only the content value from Google's HTML verification meta tag."
                    error={errors.googleSearchConsoleVerification}
                  >
                    <input
                      id="googleSearchConsoleVerification"
                      type="text"
                      maxLength={200}
                      placeholder="Google verification token"
                      value={form.googleSearchConsoleVerification}
                      onChange={(e) => update("googleSearchConsoleVerification", e.target.value.trim())}
                      className={`${inputCls} ${errors.googleSearchConsoleVerification ? inputBad : inputOk}`}
                    />
                  </Field>
                </div>
<div className="rounded-2xl border border-[#e5eae3] bg-[#fbfcfa] p-5">
                  <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#89968d]">
                    Search preview
                  </p>
                  <p className="mt-3 truncate text-[13px] text-[#4a6b59]">yourwebsite.com</p>
                  <p className="mt-1 truncate text-[19px] font-medium text-[#2a5db0]">{previewTitle}</p>
                  <p className="mt-1 line-clamp-2 text-[14px] leading-relaxed text-[#5d6d66]">{previewText}</p>
                </div>
                <div className="border-t border-[#edf0eb] pt-6">
                  <div className="mb-4">
                    <h3 className="text-[18px] font-bold text-[#1f3d34]">
                      Robots.txt
                    </h3>
                    <p className="mt-1 text-[13px] leading-relaxed text-[#929e95]">
                      Control which parts of your website search engine crawlers can access.
                      Changes are published at yourwebsite.com/robots.txt after saving.
                    </p>
                  </div>

                  <Field
                    id="robotsTxt"
                    label="Robots.txt content"
                    hint="Keep each directive on a separate line. The sitemap URL is added automatically if you do not provide one."
                  >
                    <textarea
                      id="robotsTxt"
                      rows={12}
                      spellCheck={false}
                      value={form.robotsTxt}
                      onChange={(e) => update("robotsTxt", e.target.value)}
                      placeholder={"User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api"}
                      className={`${inputCls} resize-y font-mono text-[13px] leading-relaxed`}
                    />
                  </Field>

                  <a
                    href="/robots.txt"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-[#dce5dc] px-5 py-2.5 text-[13px] font-semibold text-[#3f6b5a] transition hover:bg-[#eaf2ec]"
                  >
                    View live Robots.txt
                  </a>
                </div>
              </Section>

              {/* Sitemap */}
              <Section
                id="sitemap"
                icon={<SearchIcon />}
                tint="#e4f1e8"
                color="#3f6b5a"
                title="Sitemap.xml"
                text="Your website sitemap is generated automatically from published content"
              >
                <div className="rounded-2xl border border-[#dfe7e1] bg-[#f7f9f6] p-5">
                  <p className="text-[14px] font-semibold text-[#1f3d34]">
                    Automatic sitemap generation is active
                  </p>
                  <p className="mt-2 text-[13px] leading-relaxed text-[#718078]">
                    Published articles, quizzes, podcasts, webinars and approved personal stories are included automatically.
                  </p>
                  <a
                    href="/sitemap.xml"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-flex items-center gap-2 rounded-full border border-[#dce5dc] px-5 py-2.5 text-[13px] font-semibold text-[#3f6b5a] transition hover:bg-[#eaf2ec]"
                  >
                    View live Sitemap.xml
                  </a>
                </div>
              </Section>

              {/* LLMs.txt */}
              <Section
                id="llms"
                icon={<GlobeIcon />}
                tint="#f6e8d8"
                color="#b9825a"
                title="LLMs.txt"
                text="Provide useful guidance and website information for AI systems"
              >
                <Field
                  id="llmsTxt"
                  label="LLMs.txt content"
                  hint="This content will be published at /llms.txt when you save Settings."
                >
                  <textarea
                    id="llmsTxt"
                    rows={16}
                    spellCheck={false}
                    value={form.llmsTxt}
                    onChange={(e) => update("llmsTxt", e.target.value)}
                    placeholder="# OWN YOUR MIND"
                    className={`${inputCls} resize-y font-mono text-[13px] leading-relaxed`}
                  />
                </Field>
                <a
                  href="/llms.txt"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex items-center gap-2 rounded-full border border-[#dce5dc] px-5 py-2.5 text-[13px] font-semibold text-[#3f6b5a] transition hover:bg-[#eaf2ec]"
                >
                  View live LLMs.txt
                </a>
              </Section>

              {/* Social */}
              <Section
                id="social"
                icon={<ShareIcon />}
                tint="#e3ebf6"
                color="#4a6fa5"
                title="Social Links"
                text="Leave a field empty if you do not use that platform"
              >
                <div className="grid gap-5 md:grid-cols-2">
                  {socialFields.map((field) => (
                    <Field key={field.key} id={field.key} label={field.label} error={errors[field.key]}>
                      <input
                        id={field.key}
                        type="url"
                        maxLength={300}
                        value={form[field.key]}
                        onChange={(e) => update(field.key, e.target.value)}
                        placeholder={field.placeholder}
                        className={`${inputCls} ${errors[field.key] ? inputBad : inputOk}`}
                      />
                    </Field>
                  ))}
                </div>
              </Section>


              {/* Website Pages */}
              <Section
                id="website-pages"
                icon={<GlobeIcon />}
                tint="#e4f1e8"
                color="#3f6b5a"
                title="Website Pages"
                text="Edit the public About Us, Write for Us and Privacy Policy pages"
              >
                <WebsitePagesEditor />
              </Section>
              {/* URL Redirects */}
              <Section
                id="redirects"
                icon={<GlobeIcon />}
                tint="#e4f1e8"
                color="#3f6b5a"
                title="URL Redirects"
                text="Manage old URLs, permanent redirects and temporary redirects."
              >
                <UrlRedirectManager />
              </Section>
              {/* Account */}
              <Section
                id="account"
                icon={<ShieldIcon />}
                tint="#eadcf0"
                color="#7a5a96"
                title="Account"
                text="Manage administrator email and password securely"
              >
                <AccountSecurity adminEmail={adminEmail} />
              </Section>


              {/* Save bar */}
              <div className="sticky bottom-5 z-20 flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[#e5eae3] bg-white/95 px-6 py-4 shadow-[0_24px_48px_-24px_rgba(31,61,52,0.5)] backdrop-blur">
                <p className="flex items-center gap-2.5 text-[14px] font-semibold text-[#52645a]">
                  <span className={`h-2.5 w-2.5 rounded-full ${dirty ? "bg-[#b9825a]" : "bg-[#6f9a86]"}`} />
                  {dirty ? "You have unsaved changes" : "All changes saved"}
                </p>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={discard}
                    disabled={!dirty || saving}
                    className="rounded-full border border-[#dce5dc] px-6 py-2.5 text-[14px] font-semibold text-[#52745e] transition-colors hover:bg-[#f0f5ef] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Discard
                  </button>
                  <button
                    type="submit"
                    disabled={!dirty || saving}
                    className="rounded-full bg-gradient-to-b from-[#3f6b5a] to-[#1f3d34] px-8 py-2.5 text-[14px] font-bold text-white shadow-[0_16px_28px_-14px_rgba(31,61,52,0.8)] ring-1 ring-inset ring-white/15 transition-all hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
                  >
                    {saving ? "Saving..." : "Save Changes"}
                  </button>
                </div>
              </div>
            </div>
          </form>
        )}
      </div>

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

