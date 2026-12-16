
"use client";
import WebsiteHeading from "@/components/site/WebsiteHeading";
import { memo, useEffect, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import Link from "next/link";
import AdSlot from "@/components/ads/AdSlot";

/* ---------- COLOR THEME ---------- */
const THEME = {
  "--bg": "#f7f5ef",
  "--soft": "#eaf2ec",
  "--sage": "#6f9a86",
  "--sage-dark": "#3f6b5a",
  "--forest": "#1f3d34",
  "--coffee": "#b9825a",
  "--gold": "#e8b88a",
  "--ink": "#22312c",
  "--muted": "#5d6d66",
  "--line": "#dfe7e1",
} as CSSProperties;

/* ---------- TYPES ---------- */
type Post = {
  title: string;
  date: string;
  tag: string;
  image: string;
  imageUrl?: string;
  imageAlt?: string;
  href?: string;
  excerpt?: string;
};

type ApiPost = {
  id: string;
  title: string;
  slug: string;
  excerpt?: string;
  category?: string;
  featuredImage?: {
    url?: string;
    altText?: string;
    caption?: string;
  } | null;
  publishedAt?: string | null;
};

type PostsApiResponse = {
  success: boolean;
  posts?: ApiPost[];
  message?: string;
};

type ApiFreebie = {
  id: string;
  title: string;
  slug: string;
  description: string;
  category: string;
  coverImageUrl: string;
  fileUrl: string;
  fileName: string;
  fileSize: number;
};

type FreebiesApiResponse = {
  success: boolean;
  freebies?: ApiFreebie[];
  error?: string;
};

function formatFreebieSize(bytes: number): string {
  if (!bytes) return "PDF Resource";
  return bytes < 1024 * 1024
    ? `${(bytes / 1024).toFixed(0)} KB PDF`
    : `${(bytes / (1024 * 1024)).toFixed(1)} MB PDF`;
}
/* ---------- DATA ---------- */
const navLinks = [
  { label: "Anxiety", href: "/categories/anxiety" },
  { label: "Symptoms", href: "/categories/symptoms" },
  { label: "Treatments", href: "/categories/treatments" },
  { label: "Therapy", href: "/categories/therapy" },
  { label: "About Us", href: "/about" },
  { label: "Contact Us", href: "/contact" },

];

const moods = ["Anxiety", "Stress", "Activities", "Depression", "Mood Swings"];



const resources: Post[] = [
  { title: "Is Tech Addiction in Teens Real? Tips To Stay Mindful", date: "", tag: "Teens", image: "resource-1", excerpt: "Our lives revolve around technology and the internet more than ever." },
  { title: "What Is Somatic Experiencing? 4 Simple Exercises", date: "", tag: "Somatic", image: "resource-2", excerpt: "You might have heard of somatic therapy, but how does it work?" },
  { title: "Exposure Therapy Compared: Gradual vs Flooding", date: "", tag: "Therapy", image: "resource-3", excerpt: "Feeling fearful and anxious can be paralyzing. Here is how therapy helps." },
  { title: "Best Online Therapy Options for Teens", date: "", tag: "Teens", image: "resource-4", excerpt: "Online therapy is one of the easiest ways to connect with support." },
  { title: "Confidentiality and Therapy: What To Know", date: "", tag: "Therapy", image: "resource-5", excerpt: "Trust is the foundation of any therapy relationship." },
  { title: "Unconditional Positive Regard: Meaning and Use", date: "", tag: "Counseling", image: "resource-6", excerpt: "A helpful idea for therapists, counselors and caregivers." },
  { title: "8 Counseling Strategies For Grief and Loss", date: "", tag: "Grief", image: "resource-7", excerpt: "Grieving is not just a feeling, it is a process we move through." },
  { title: "Mini-Guide: Motivational Enhancement Therapy", date: "", tag: "Guide", image: "resource-8", excerpt: "A short guide to how this approach supports lasting change." },
];

const covers = [
  ["#cfe5d6", "#9fc7b3"],
  ["#f6dcc1", "#e8b88a"],
  ["#d9e4f2", "#a9c1e3"],
  ["#eadcf0", "#c9aedb"],
  ["#f4e3e3", "#e3b5b5"],
  ["#fdf0c8", "#f0d27d"],
];

const socials = [
  {
    label: "Facebook",
    path: "M13.5 22v-8.2h2.8l.5-3.3h-3.3V8.4c0-.9.3-1.6 1.7-1.6h1.7V3.9c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.4H7.3v3.3h2.9V22h3.3z",
  },
  {
    label: "Instagram",
    path: "M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5zm0 2a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V7a3 3 0 0 0-3-3H7zm5 3.5a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9zm0 2a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zM17.3 5.8a1.1 1.1 0 1 1 0 2.2 1.1 1.1 0 0 1 0-2.2z",
  },
  {
    label: "X",
    path: "M18.2 2.5h3.3l-7.2 8.3 8.5 11.2h-6.7l-5.2-6.8-6 6.8H1.6l7.7-8.8L1.2 2.5H8l4.7 6.2 5.5-6.2zm-1.2 17.5h1.8L7.1 4.4H5.2L17 20z",
  },
  {
    label: "YouTube",
    path: "M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2C.5 9.1.5 12 .5 12s0 2.9.5 4.8a3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1c.5-1.9.5-4.8.5-4.8s0-2.9-.5-4.8zM9.8 15.3V8.7l5.8 3.3-5.8 3.3z",
  },
  {
    label: "LinkedIn",
    path: "M4.98 3.5a2.5 2.5 0 11-.02 5 2.5 2.5 0 01.02-5zM3 9.5h4V21H3zM9.5 9.5h3.8v1.6h.1c.5-1 1.8-2 3.7-2 4 0 4.7 2.6 4.7 6V21h-4v-5.1c0-1.2 0-2.8-1.7-2.8s-2 1.3-2 2.7V21h-4z",
  },
  {
    label: "Pinterest",
    path: "M12 2a10 10 0 0 0-3.6 19.3c-.1-.8-.2-2 0-2.9l1.3-5.5s-.3-.6-.3-1.5c0-1.4.8-2.5 1.8-2.5.8 0 1.2.6 1.2 1.4 0 .9-.6 2.2-.9 3.4-.3 1 .5 1.8 1.5 1.8 1.8 0 3.2-1.9 3.2-4.7 0-2.5-1.8-4.2-4.3-4.2-2.9 0-4.6 2.2-4.6 4.5 0 .9.3 1.9.8 2.4.1.1.1.2.1.4l-.3 1.1c0 .2-.2.3-.4.2-1.3-.6-2.1-2.4-2.1-3.9 0-3.2 2.3-6.1 6.7-6.1 3.5 0 6.2 2.5 6.2 5.8 0 3.5-2.2 6.4-5.2 6.4-1 0-2-.5-2.3-1.1l-.6 2.4c-.2.9-.8 2-1.2 2.7A10 10 0 1 0 12 2z",
  },
];

/* ---------- HELPERS ---------- */
function formatPostDate(value?: string | null): string {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(date);
}

/* ---------- ICONS ---------- */
function LeafLogo({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M20 4c-9 0-15 4.5-15 11 0 2 .6 3.6 1.6 4.7C8 20.2 9.6 20.6 11 20.6 17 20.6 20 15 20 4z" />
      <path d="M5.5 20C8 14 12 10.5 16 8.5" />
    </svg>
  );
}

function ArrowIcon({ size = 16 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <line x1="5" y1="12" x2="19" y2="12" />
      <polyline points="13 6 19 12 13 18" />
    </svg>
  );
}

/* ---------- SMALL PIECES ---------- */
function TitleU({ children }: { children: ReactNode }) {
  return (
    <span className="box-decoration-clone bg-gradient-to-r from-[#b9825a] to-[#b9825a] bg-[length:0%_2px] bg-left-bottom bg-no-repeat pb-1 transition-[background-size] duration-500 ease-out group-hover:bg-[length:100%_2px]">
      {children}
    </span>
  );
}

function Cover({
  src,
  idx,
  tag,
  className = "",
  imageUrl,
  imageAlt = "",
  imageFit = "cover",
}: {
  src: string;
  idx: number;
  tag?: string;
  className?: string;
  imageUrl?: string;
  imageAlt?: string;
  imageFit?: "cover" | "contain";
}) {
  const [a, b] = covers[idx % covers.length];

  return (
    <div
      className={`relative overflow-hidden ${className}`}
      style={{ background: imageFit === "contain" ? "#E9F0EA" : `linear-gradient(135deg, ${a}, ${b})` }}
    >
      {imageUrl || src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={imageUrl || `/images/${src}.jpg`}
          alt={imageAlt}
          loading="lazy"
          className={`absolute inset-0 h-full w-full ${imageFit === "contain" ? "object-contain" : "object-cover transition-transform duration-700 group-hover:scale-105"}`}
        />
      ) : null}

      {imageFit !== "contain" && <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent" />}

      {tag && (
        <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#3f6b5a] shadow-sm backdrop-blur-sm">
          {tag}
        </span>
      )}
    </div>
  );
}

function Btn({
  href,
  children,
  tone = "dark",
}: {
  href: string;
  children: ReactNode;
  tone?: "dark" | "light";
}) {
  const body =
    tone === "dark"
      ? "bg-gradient-to-b from-[#3f6b5a] to-[#1f3d34] text-white ring-1 ring-inset ring-white/15 shadow-[0_18px_32px_-16px_rgba(31,61,52,0.75)] hover:shadow-[0_24px_38px_-16px_rgba(31,61,52,0.85)]"
      : "bg-white text-[#1f3d34] shadow-[0_18px_32px_-16px_rgba(0,0,0,0.5)] hover:bg-[#fbf6ec]";

  const knob = tone === "dark" ? "bg-white/15 text-white" : "bg-[#1f3d34] text-white";

  return (
    <Link
      href={href}
      className={`group inline-flex items-center gap-4 rounded-full py-2.5 pl-8 pr-2.5 text-[15px] font-semibold transition-all duration-300 hover:-translate-y-0.5 ${body}`}
    >
      {children}
      <span
        className={`flex h-9 w-9 items-center justify-center rounded-full transition-transform duration-300 group-hover:translate-x-0.5 ${knob}`}
      >
        <ArrowIcon />
      </span>
    </Link>
  );
}

function ReadLink({ href = "#" }: { href?: string }) {
  return (
    <Link
      href={href}
      className="mt-auto inline-flex items-center gap-3 pt-6 text-[14px] font-bold text-[#1f3d34]"
    >
      <span className="bg-gradient-to-r from-[#b9825a] to-[#b9825a] bg-[length:0%_1.5px] bg-left-bottom bg-no-repeat pb-0.5 transition-[background-size] duration-500 ease-out group-hover:bg-[length:100%_1.5px]">
        Read Blog
      </span>
      <span className="flex h-8 w-8 items-center justify-center rounded-full border border-[#b9825a]/50 text-[#b9825a] transition-all duration-300 group-hover:border-[#b9825a] group-hover:bg-[#b9825a] group-hover:text-white">
        <ArrowIcon size={14} />
      </span>
    </Link>
  );
}

function SectionTitle({
  eyebrow,
  title,
  sub,
}: {
  eyebrow: string;
  title: string;
  sub?: string;
}) {
  const headingIds: Record<string, string> = {
    "Podcasts & Webinars": "home-podcasts",
    "Tools to Support Your Growth": "home-freebies",
    "We Are Here For You": "home-support",
    "Therapy Resources": "home-therapy",
  };

  const headingId = headingIds[title];

  return (
    <div className="mx-auto mb-12 max-w-[780px] text-center">
      <span className="inline-block rounded-full border border-[#6f9a86]/40 bg-white px-4 py-1.5 text-[12px] font-bold uppercase tracking-[0.2em] text-[var(--sage-dark)]">
        {eyebrow}
      </span>
      {headingId ? (
        <WebsiteHeading
          id={headingId}
          fallback={title}
          as="h2"
          className="mt-5 font-serif text-[40px] font-bold leading-[1.15] text-[var(--forest)] md:text-[46px]"
        />
      ) : (
        <h2 className="mt-5 font-serif text-[40px] font-bold leading-[1.15] text-[var(--forest)] md:text-[46px]">
          {title}
        </h2>
      )}
      <div className="mx-auto mt-5 h-1 w-14 rounded-full bg-[var(--gold)]" />
      {sub && <p className="mt-5 text-[17px] leading-relaxed text-[var(--muted)]">{sub}</p>}
    </div>
  );
}
function PostCard({ post, idx }: { post: Post; idx: number }) {
  const href = post.href || "#";

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-[20px] border border-[var(--line)] bg-white shadow-[0_10px_28px_-18px_rgba(31,61,52,0.25)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_20px_38px_-18px_rgba(31,61,52,0.35)]">
      <Link href={href} className="block">
        <Cover
          src={post.image}
          imageUrl={post.imageUrl}
          imageAlt={post.imageAlt}
          tag={post.tag}
          idx={idx}
          className="aspect-[16/10] w-full"
          imageFit="contain"
        />
      </Link>

      <div className="flex flex-1 flex-col p-3">
        <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">
          {post.date}
        </p>

        <h3 className="mt-1.5 font-serif text-[16px] font-bold leading-snug text-[var(--forest)]">
          <Link href={href}>
            <TitleU>{post.title}</TitleU>
          </Link>
        </h3>

        <div className="mt-auto pt-3">
          <ReadLink href={href} />
        </div>
      </div>
    </article>
  );
}
function FeaturedCard({ post }: { post: Post }) {
  return <PostCard post={post} idx={0} />;
}
function AdTag({ dark = true }: { dark?: boolean }) {
  return (
    <span
      className={`rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] ${
        dark
          ? "border border-white/30 bg-black/25 text-white backdrop-blur-sm"
          : "border border-[var(--line)] bg-[var(--bg)] text-[var(--muted)]"
      }`}
    >
      Advertisement
    </span>
  );
}

/* ---------- ADS ---------- */
function AdWide() {
  return (
    <section className="px-4 pb-24">
      <AdSlot placement="home-dark" />
    </section>
  );
}

function AdSlim() {
  return (
    <section className="px-4 pb-24">
      <AdSlot placement="home-slim" />
    </section>
  );
}

function HomeSidebarAd() {
  return (
    <section className="px-4 py-20">
      <AdSlot placement="home-dark" />
    </section>
  );
}

/* ---------- HEADER ---------- */
const Header = memo(function Header() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-[#dfe7e1]/80 bg-[#fbfaf6]/95 shadow-[0_8px_30px_-22px_rgba(31,61,52,0.45)] backdrop-blur-xl">
      <div className="mx-auto flex min-h-[82px] max-w-[1380px] items-center justify-between gap-2 px-3 py-3 sm:gap-5 sm:px-5 lg:px-10">
        <Link href="/" className="group flex min-w-0 shrink-0 items-center gap-2 sm:gap-3">
          <img
            src="/header-gemini-logo.jpeg"
            alt="OWN YOUR MIND"
            className="h-10 w-10 shrink-0 rounded-full object-cover sm:h-[58px] sm:w-[58px]"
          />
          <span className="brand-wordmark">OWN YOUR MIND</span>
        </Link>

        <nav className="hidden items-center gap-1.5 lg:flex">
          {navLinks.map((l) => (
            <Link
              key={l.label}
              href={l.href}
              className={
                l.label === "Write for Us"
                  ? "group inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#b9825a] to-[#e8b88a] px-4 py-2.5 text-[13px] font-bold tracking-[0.01em] text-[#1f3d34] shadow-[0_5px_16px_-7px_rgba(185,130,90,0.65)] ring-1 ring-inset ring-white/40 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_9px_22px_-8px_rgba(185,130,90,0.8)] xl:px-5"
                  : l.label === "Contact Us"
                    ? "whitespace-nowrap rounded-full bg-[#1f3b32] px-5 py-2 text-[13px] font-semibold tracking-[0.01em] text-white transition-colors duration-300 hover:bg-[#152c25] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C66A32] focus-visible:ring-offset-2"
                    : "group relative rounded-full border border-transparent px-3 py-2.5 text-[13px] font-semibold tracking-[0.01em] text-[#40564b] transition-all duration-300 hover:border-[#dfe7e1] hover:bg-white hover:text-[#1f3d34] hover:shadow-[0_5px_16px_-12px_rgba(31,61,52,0.45)] xl:px-3.5"
              }
            >
              {l.label}
              {l.label === "Write for Us" ? (
                <ArrowIcon size={14} />
              ) : l.label === "Contact Us" ? null : (
                <span className="absolute bottom-1 left-1/2 h-[2px] w-0 -translate-x-1/2 rounded-full bg-gradient-to-r from-[#b9825a] to-[#e8b88a] transition-all duration-300 group-hover:w-1/2" />
              )}
            </Link>
          ))}
        </nav>

        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#dfe7e1] bg-white text-[#1f3d34] transition-all hover:border-[#b9825a]/60 hover:bg-[#eaf2ec] sm:h-11 sm:w-11 lg:hidden"
        >
          {open ? (
            <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          ) : (
            <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <line x1="3" y1="6" x2="21" y2="6" />
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="18" x2="21" y2="18" />
            </svg>
          )}
        </button>
      </div>

      {open && (
        <div className="border-t border-[#dfe7e1] bg-[#fbfaf6] px-5 pb-5 pt-3 shadow-lg lg:hidden">
          <nav className="mx-auto max-w-[1380px] space-y-1">
            {navLinks.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className={l.label === "Write for Us" ? "flex items-center justify-between rounded-full border border-[#e8b88a]/70 bg-gradient-to-r from-[#b9825a] to-[#e8b88a] px-4 py-3.5 text-[14px] font-bold text-[#1f3d34] shadow-sm transition-all hover:shadow-md" : l.label === "Contact Us" ? "flex items-center justify-between whitespace-nowrap rounded-full bg-[#1f3b32] px-5 py-3.5 text-[14px] font-semibold text-white transition-colors duration-300 hover:bg-[#152c25]" : "flex items-center justify-between rounded-xl px-4 py-3.5 text-[14px] font-semibold text-[#40564b] transition-all hover:bg-white hover:text-[#1f3d34]"}
              >
                {l.label}
                <ArrowIcon size={14} />
              </Link>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
});

/* ---------- HERO ---------- */
function Hero() {
  return (
    <section className="relative overflow-hidden bg-[#16322a] pb-24 pt-28 sm:pb-28 sm:pt-32 text-center text-white">
      <div
        className="pointer-events-none absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: "url('/images/hero-misty-lakeside.png')",
        }}
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#102c25]/65 via-[#16322a]/55 to-[#16322a]/75" />

      <div className="pointer-events-none absolute -left-24 top-16 h-80 w-80 rounded-full bg-white/10 blur-3xl" />
      <div className="pointer-events-none absolute -right-24 bottom-10 h-96 w-96 rounded-full bg-[#e8b88a]/20 blur-3xl" />

      <div className="relative mx-auto max-w-[920px] px-4">
        <span className="inline-flex max-w-full flex-wrap items-center justify-center gap-2 rounded-full border border-white/25 bg-white/10 px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-white/90 backdrop-blur-sm sm:gap-2.5 sm:px-5 sm:text-[13px] sm:tracking-[0.22em]">
          <LeafLogo />
          Welcome to OWN YOUR MIND
        </span>

        <h1 className="mt-8 font-serif text-[clamp(40px,10vw,56px)] font-bold leading-[1.05] md:text-[84px]">
          Just Breathe
          <br />
          And{" "}
          <span className="text-[#A8D5B5]">
            Relax...
          </span>
        </h1>

        <p className="mx-auto mt-6 max-w-[620px] text-[16px] leading-relaxed text-white/80 sm:text-[18px]">
          Calm reads, honest stories and gentle tools for a lighter mind.
        </p>


        <div className="mx-auto mt-10 max-w-[820px] rounded-[28px] border border-white/20 bg-white/10 p-4 backdrop-blur-md sm:mt-14 sm:p-7">
          <WebsiteHeading id="home-feeling" fallback="How Are You Feeling Today?" as="h2" className="font-serif text-[23px] font-bold sm:text-[26px] md:text-[30px]" />

          <div className="mt-5 flex flex-wrap justify-center gap-3">
            {moods.map((m) => (
              <Link
                key={m}
                href={`/blogs?search=${encodeURIComponent(m)}`}
                className="flex items-center gap-2 rounded-full bg-white/90 px-4 py-2.5 text-[14px] font-semibold text-[#1f3d34] transition-all hover:-translate-y-0.5 hover:bg-[#e8b88a] sm:gap-2.5 sm:px-5 sm:text-[15px]"
              >
                <span className="h-2 w-2 rounded-full bg-[#3f6b5a]" />
                {m}
              </Link>
            ))}
          </div>
        </div>
      </div>

      <svg
        className="absolute bottom-0 left-0 w-full"
        viewBox="0 0 1440 90"
        preserveAspectRatio="none"
        fill="#f7f5ef"
      >
        <path d="M0,50 C240,100 480,0 720,40 C960,80 1200,20 1440,60 L1440,90 L0,90 Z" />
      </svg>
    </section>
  );
}

/* ---------- PODCASTS & WEBINARS ---------- */
function PodcastSection() {
  type PodcastItem = {
    id: string;
    title: string;
    slug: string;
    episodeNumber: number;
    category: string;
    coverImageUrl: string;
    releaseDate: string;
  };

  type WebinarItem = {
    id: string;
    title: string;
    slug: string;
    description: string;
    speaker: string;
    category: string;
    coverImageUrl: string;
    platform: string;
    eventUrl: string;
    webinarDate: string;
  };

  const [tab, setTab] = useState<"podcasts" | "webinars">("podcasts");
  const [visiblePodcastCount, setVisiblePodcastCount] = useState(9);
  const [visibleWebinarCount, setVisibleWebinarCount] = useState(9);
  const [platformLinks, setPlatformLinks] = useState<Record<string, string>>({});
  const [podcastItems, setPodcastItems] = useState<PodcastItem[]>([]);
  const [podcastsLoading, setPodcastsLoading] = useState(true);
  const [podcastsError, setPodcastsError] = useState(false);
  const [webinarItems, setWebinarItems] = useState<WebinarItem[]>([]);
  const [webinarsLoading, setWebinarsLoading] = useState(true);
  const [webinarsError, setWebinarsError] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadPlatformLinks() {
      try {
        const response = await fetch("/api/public/settings", {
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error("Failed to load platform links.");
        }

        const result = await response.json();
        const settings = result?.settings;

        if (!active || !settings || typeof settings !== "object") {
          return;
        }

        const keys = [
          "podcastSpotify",
          "podcastApple",
          "webinarFacebook",
          "webinarYouTube",
        ];

        const links: Record<string, string> = {};

        for (const key of keys) {
          const value = settings[key];

          if (
            typeof value === "string" &&
            /^https?:\/\/\S+$/i.test(value.trim())
          ) {
            links[key] = value.trim();
          }
        }

        setPlatformLinks(links);
      } catch (error) {
        console.error("Homepage platform links error:", error);
      }
    }

    void loadPlatformLinks();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;

    async function loadPodcasts() {
      try {
        setPodcastsLoading(true);
        setPodcastsError(false);

        const response = await fetch("/api/public/podcasts", {
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error("Failed to load podcasts.");
        }

        const result = await response.json();

        if (!result.success || !Array.isArray(result.podcasts)) {
          throw new Error("Invalid podcast response.");
        }

        const published = result.podcasts.filter(
          (podcast: PodcastItem) =>
            podcast.title && podcast.slug
        );

        if (active) {
          setPodcastItems(published);
        }
      } catch (error) {
        console.error("Homepage podcasts error:", error);

        if (active) {
          setPodcastsError(true);
          setPodcastItems([]);
        }
      } finally {
        if (active) {
          setPodcastsLoading(false);
        }
      }
    }

    void loadPodcasts();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;

    async function loadWebinars() {
      try {
        setWebinarsLoading(true);
        setWebinarsError(false);

        const response = await fetch("/api/public/webinars", {
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error("Failed to load webinars.");
        }

        const result = await response.json();

        if (!result.success || !Array.isArray(result.webinars)) {
          throw new Error("Invalid webinar response.");
        }

        const published = result.webinars.filter(
          (webinar: WebinarItem) => webinar.title && webinar.slug
        );

        if (active) {
          setWebinarItems(published);
        }
      } catch (error) {
        console.error("Homepage webinars error:", error);

        if (active) {
          setWebinarsError(true);
          setWebinarItems([]);
        }
      } finally {
        if (active) {
          setWebinarsLoading(false);
        }
      }
    }

    void loadWebinars();

    return () => {
      active = false;
    };
  }, []);
  const podcastCards = podcastItems.map((podcast) => ({
    title: podcast.title,
    date: podcast.releaseDate
      ? new Date(`${podcast.releaseDate}T00:00:00`).toLocaleDateString(
          "en-US",
          { month: "long", day: "numeric", year: "numeric" }
        )
      : "Latest episode",
    tag: `Episode ${podcast.episodeNumber}`,
    image: "",
    imageUrl: podcast.coverImageUrl,
    href: `/podcasts/${encodeURIComponent(podcast.slug)}`,
  }));

  const webinarCards = webinarItems.map((webinar) => ({
    title: webinar.title,
    date: webinar.webinarDate
      ? new Date(webinar.webinarDate).toLocaleDateString("en-US", {
          month: "long",
          day: "numeric",
          year: "numeric",
        })
      : "Upcoming webinar",
    tag: "Webinar",
    image: "",
    imageUrl: webinar.coverImageUrl || "",
    href: `/webinars/${encodeURIComponent(webinar.slug)}`,
  }));

  const items = tab === "podcasts" ? podcastCards : webinarCards;
  const visibleItems =
    tab === "podcasts"
      ? items.slice(0, visiblePodcastCount)
      : items.slice(0, visibleWebinarCount);

  const platformLinksForTab = (
    tab === "podcasts"
      ? [
          { label: "Spotify", href: platformLinks.podcastSpotify },
          { label: "Apple Podcasts", href: platformLinks.podcastApple },
        ]
      : [
          { label: "Facebook", href: platformLinks.webinarFacebook },
          { label: "YouTube", href: platformLinks.webinarYouTube },
        ]
  ).filter(
    (platform) =>
      typeof platform.href === "string" &&
      platform.href.trim().length > 0
  );

  return (
    <section id="podcasts" className="bg-[var(--soft)] py-24">
      <div className="mx-auto max-w-[1240px] px-4">
        <SectionTitle
          eyebrow="Listen & Watch"
          title="Podcasts & Webinars"
          sub="We host regular online discussions and share podcasts on mental wellbeing, for when you want to laugh, cry or simply unwind."
        />

        <div className="mx-auto mb-10 flex w-full max-w-[360px] justify-center rounded-full bg-white p-1.5 shadow-sm">
          {(["podcasts", "webinars"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`flex-1 rounded-full px-3 py-2.5 text-[14px] font-semibold capitalize transition-all sm:px-9 sm:text-[15px] ${
                tab === t
                  ? "bg-gradient-to-b from-[#3f6b5a] to-[#1f3d34] text-white shadow-md"
                  : "text-[var(--sage-dark)] hover:bg-[var(--soft)]"
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {platformLinksForTab.length > 0 && (
          <div className="mb-12 flex flex-wrap items-center justify-center gap-3">
            <span className="mr-2 text-[15px] font-semibold text-[var(--ink)]">
              {tab === "podcasts" ? "Listen on" : "Watch on"}
            </span>

            {platformLinksForTab.map((platform) => (
              <a
                key={platform.label}
                href={platform.href}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full border border-[#3f6b5a]/40 bg-white px-6 py-2 text-[14px] font-semibold text-[var(--sage-dark)] transition-colors hover:bg-[var(--sage-dark)] hover:text-white"
              >
                {platform.label}
              </a>
            ))}
          </div>
        )}

        {tab === "podcasts" && podcastsLoading ? (
          <div className="py-16 text-center text-sm text-[var(--muted)]">
            Loading latest podcast episodes...
          </div>
        ) : tab === "podcasts" && podcastsError ? (
          <div className="py-16 text-center text-sm text-[var(--muted)]">
            Podcasts could not be loaded. Please try again later.
          </div>
        ) : tab === "webinars" && webinarsLoading ? (
          <div className="py-16 text-center text-sm text-[var(--muted)]">
            Loading latest webinars...
          </div>
        ) : tab === "webinars" && webinarsError ? (
          <div className="py-16 text-center text-sm text-[var(--muted)]">
            Webinars could not be loaded. Please try again later.
          </div>
        ) : items.length === 0 ? (
          <div className="rounded-2xl bg-white px-5 py-16 text-center">
            <p className="font-serif text-2xl font-bold text-[var(--forest)]">
              {tab === "podcasts"
                ? "No episodes published yet"
                : "More webinars coming soon"}
            </p>
            <p className="mt-2 text-sm text-[var(--muted)]">
              {tab === "podcasts"
                ? "Published podcast episodes will appear here."
                : "Stay tuned for our upcoming discussions."}
            </p>
          </div>
        ) : (
          <>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {visibleItems.map((p, i) => (
              <article
                key={p.href + p.title}
                className="group flex h-full flex-col overflow-hidden rounded-[20px] border border-[var(--line)] bg-white shadow-[0_10px_28px_-18px_rgba(31,61,52,0.25)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_20px_38px_-18px_rgba(31,61,52,0.35)]"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#e8ece5]">
                  {p.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={p.imageUrl}
                      alt={p.title}
                      className="h-full w-full object-contain"
                    />
                  ) : (
                    <Cover
                      src={p.image}
                      tag={p.tag}
                      idx={i + 2}
                      className="h-full w-full"
                      imageFit="contain"
                    />
                  )}

                  <Link
                    href={p.href}
                    aria-label={`Open ${p.title}`}
                    className="absolute bottom-4 right-4 flex h-12 w-12 items-center justify-center rounded-full bg-white/95 text-[#1f3d34] shadow-lg transition-transform duration-300 group-hover:scale-110"
                  >
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                    >
                      <path d="M8 5v14l11-7z" />
                    </svg>
                  </Link>
                </div>

                <div className="flex flex-1 flex-col p-3">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">
                    {p.date}
                  </p>

                  <h3 className="mt-1.5 font-serif text-[16px] font-bold leading-snug text-[var(--forest)]">
                    <Link href={p.href}>
                      <TitleU>{p.title}</TitleU>
                    </Link>
                  </h3>
                </div>
              </article>
            ))}
          </div>
          {tab === "podcasts" && podcastCards.length > 9 && (
            <PageLinkButton href="/podcasts" />
          )}
          {tab === "webinars" && webinarCards.length > visibleWebinarCount && (
            <LoadMoreButton
              label="Load More Webinars"
              onClick={() => setVisibleWebinarCount((count) => count + 9)}
            />
          )}
          </>
        )}
      </div>
    </section>
  );
}
function LoadMoreButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <div className="mt-12 text-center">
      <button
        type="button"
        onClick={onClick}
        className="inline-flex items-center justify-center rounded-full bg-gradient-to-b from-[#3f6b5a] to-[#1f3d34] px-5 py-3.5 text-[14px] font-semibold text-white shadow-[0_18px_32px_-16px_rgba(31,61,52,0.75)] sm:px-9 sm:text-[15px] ring-1 ring-inset ring-white/15 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_24px_38px_-16px_rgba(31,61,52,0.85)]"
      >
        {label}
      </button>
    </div>
  );
}
function PageLinkButton({ href, label = "Load More" }: { href: string; label?: string }) {
  return (
    <div className="mt-12 text-center">
      <Link
        href={href}
        className="inline-flex items-center justify-center rounded-full bg-gradient-to-b from-[#3f6b5a] to-[#1f3d34] px-5 py-3.5 text-[14px] font-semibold text-white shadow-[0_18px_32px_-16px_rgba(31,61,52,0.75)] sm:px-9 sm:text-[15px] ring-1 ring-inset ring-white/15 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_24px_38px_-16px_rgba(31,61,52,0.85)]"
      >
        {label}
      </Link>
    </div>
  );
}
/* ---------- PAGE ---------- */
export default function Home() {
  const [socialLinks, setSocialLinks] = useState<Record<string, string>>({});

  useEffect(() => {
    let active = true;

    const loadSocialLinks = async () => {
      try {
        const response = await fetch("/api/public/settings", {
          cache: "no-store",
        });

        if (!response.ok) return;

        const data = await response.json();

        if (active && data?.settings && typeof data.settings === "object") {
          setSocialLinks(data.settings);
        }
      } catch (error) {
        console.error("Failed to load social links:", error);
      }
    };

    void loadSocialLinks();

    return () => {
      active = false;
    };
  }, []);
  const [blogs, setBlogs] = useState<Post[]>([]);
  const [blogsLoading, setBlogsLoading] = useState(true);
  const [blogsError, setBlogsError] = useState(false);
  const [visibleAnxietyCount, setVisibleAnxietyCount] = useState(6);

  const [therapyResources, setTherapyResources] = useState<Post[]>(resources);

  useEffect(() => {
    let cancelled = false;

    async function loadTherapyResources() {
      try {
        const response = await fetch("/api/therapy-resources", {
          cache: "no-store",
        });

        if (!response.ok) return;

        const result = await response.json();

        if (!cancelled && result.success && Array.isArray(result.resources)) {
          const mappedResources: Post[] = result.resources.map(
            (resource: {
              title: string;
              slug: string;
              tag?: string;
              excerpt?: string;
              featuredImage?: {
                url?: string;
                altText?: string;
              } | null;
            }) => ({
              title: resource.title,
              date: "",
              tag: resource.tag || "Guide",
              image: "resource-1",
              imageUrl: resource.featuredImage?.url || undefined,
              imageAlt: resource.featuredImage?.altText || resource.title,
              href: `/post/${resource.slug}`,
              excerpt: resource.excerpt || "",
            })
          );

          setTherapyResources(mappedResources);
        }
      } catch (error) {
        console.error("Unable to load Therapy Resources:", error);
      }
    }

    void loadTherapyResources();

    return () => {
      cancelled = true;
    };
  }, []);

  const [freebies, setFreebies] = useState<ApiFreebie[]>([]);
  const [freebiesLoading, setFreebiesLoading] = useState(true);
  const [visibleFreebiesCount, setVisibleFreebiesCount] = useState(3);

  useEffect(() => {
    let active = true;

    async function loadBlogs() {
      try {
        setBlogsLoading(true);
        setBlogsError(false);

        const response = await fetch("/api/public/posts", {
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error("Failed to fetch published posts.");
        }

        const result = (await response.json()) as PostsApiResponse;

        if (!result.success || !Array.isArray(result.posts)) {
          throw new Error(result.message || "Invalid posts response.");
        }

        const formattedPosts: Post[] = result.posts
          .filter((post) => Boolean(post.title && post.slug))
          .map((post) => ({
            title: post.title,
            date: formatPostDate(post.publishedAt),
            tag: post.category || "Article",
            image: "",
            imageUrl: post.featuredImage?.url || undefined,
            imageAlt: post.featuredImage?.altText || post.title,
            href: `/post/${encodeURIComponent(post.slug)}`,
            excerpt: post.excerpt || "",
          }));

        if (active) {
          setBlogs(formattedPosts);
        }
      } catch (error) {
        console.error("Home page blogs error:", error);

        if (active) {
          setBlogsError(true);
          setBlogs([]);
        }
      } finally {
        if (active) {
          setBlogsLoading(false);
        }
      }
    }

    loadBlogs();

    return () => {
      active = false;
    };
  }, []);


  useEffect(() => {
    let active = true;

    async function loadFreebies() {
      try {
        const response = await fetch("/api/public/freebies", {
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error("Failed to fetch published freebies.");
        }

        const result = (await response.json()) as FreebiesApiResponse;

        if (!result.success || !Array.isArray(result.freebies)) {
          throw new Error(result.error || "Invalid freebies response.");
        }

        const publishedFreebies = result.freebies.filter(
          (item) => Boolean(item.title && item.fileUrl && item.coverImageUrl)
        );

        if (active) {
          setFreebies(publishedFreebies);
        }
      } catch (error) {
        console.error("Home page freebies error:", error);

        if (active) {
          setFreebies([]);
        }
      } finally {
        if (active) {
          setFreebiesLoading(false);
        }
      }
    }

    loadFreebies();

    return () => {
      active = false;
    };
  }, []);

  return (
    <div style={THEME} className="bg-[var(--bg)] text-[var(--ink)]">
      <Header />
      <Hero />

      {/* Category-wise Blogs */}
      {(["Anxiety", "Symptoms", "Treatments", "Therapy"] as const).map(
        (category, sectionIndex) => {
          const categoryBlogs = blogs.filter(
            (post) =>
              post.tag.trim().toLowerCase() === category.toLowerCase()
          );

          const visibleCategoryBlogs = categoryBlogs.slice(0, category === "Anxiety" ? visibleAnxietyCount : 6);

          return (
            <section
              key={category}
              id={category.toLowerCase()}
              className={`py-14 sm:py-16 ${
                sectionIndex % 2 === 1 ? "bg-[var(--soft)]" : "bg-[var(--bg)]"
              }`}
            >
              <div className="mx-auto max-w-[1240px] px-4">
                <SectionTitle
                  eyebrow="Explore by Category"
                  title={category}
                  sub={`Explore our latest published articles about ${category.toLowerCase()}.`}
                />

                {blogsLoading ? (
                  <div className="rounded-[28px] border border-[var(--line)] bg-white px-6 py-16 text-center">
                    <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-[#dfe7e1] border-t-[#3f6b5a]" />
                    <p className="mt-5 text-[15px] font-semibold text-[var(--muted)]">
                      Loading {category.toLowerCase()} articles...
                    </p>
                  </div>
                ) : blogsError ? (
                  <div className="rounded-[28px] border border-[var(--line)] bg-white px-6 py-12 text-center">
                    <h3 className="font-serif text-[25px] font-bold text-[var(--forest)]">
                      Articles Could Not Be Loaded
                    </h3>
                    <p className="mt-3 text-[15px] text-[var(--muted)]">
                      Please refresh the page and try again.
                    </p>
                  </div>
                ) : categoryBlogs.length > 0 ? (
                  <>
                    <div className="grid grid-cols-1 items-stretch gap-5 sm:grid-cols-2 lg:grid-cols-3">
                      {visibleCategoryBlogs.map((post, index) =>
                        index === 0 ? (
                          <FeaturedCard key={post.href || post.title} post={post} />
                        ) : (
                          <PostCard
                            key={post.href || post.title}
                            post={post}
                            idx={index}
                          />
                        )
                      )}
                    </div>

                    {category === "Anxiety" && categoryBlogs.length > visibleAnxietyCount && (
                      <LoadMoreButton
                        label="Load More"
                        onClick={() => setVisibleAnxietyCount((count) => count + 6)}
                      />
                    )}

                    {category === "Symptoms" && categoryBlogs.length > 6 && (
                      <PageLinkButton href="/categories/symptoms" label="Explore More" />
                    )}

                    {category === "Treatments" && categoryBlogs.length > 6 && (
                      <PageLinkButton href="/categories/treatments" label="Explore More" />
                    )}

                    {category === "Therapy" && categoryBlogs.length > 6 && (
                      <PageLinkButton href="/categories/therapy" label="Explore More" />
                    )}
                  </>
                ) : (
                  <div className="rounded-[28px] border border-[var(--line)] bg-white px-6 py-12 text-center">
                    <h3 className="font-serif text-[25px] font-bold text-[var(--forest)]">
                      New {category} Articles Coming Soon
                    </h3>
                    <p className="mt-3 text-[15px] text-[var(--muted)]">
                      We are preparing helpful articles for this category.
                    </p>
                  </div>
                )}
              </div>
            </section>
          );
        }
      )}

      {/* Community Personal Stories */}
{/* Published Freebies */}
      {!freebiesLoading && freebies.length > 0 && (
        <section id="freebies" className="bg-[var(--soft)] py-16 sm:py-20">
          <div className="mx-auto max-w-[1240px] px-4">
            <SectionTitle
              eyebrow="Free Resources"
              title="Tools to Support Your Growth"
              sub="Explore our thoughtfully created journals, worksheets and downloadable resources to support your personal growth."
            />

            <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {freebies.slice(0, visibleFreebiesCount).map((item) => (
                <article
                  key={item.id}
                  className="group flex flex-col overflow-hidden rounded-[28px] border border-[var(--line)] bg-white shadow-[0_14px_34px_-18px_rgba(31,61,52,0.28)] transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_28px_54px_-20px_rgba(31,61,52,0.4)]"
                >
                  <div className="relative aspect-[16/10] overflow-hidden bg-[#edf2eb]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.coverImageUrl}
                      alt={item.title}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <span className="absolute left-4 top-4 rounded-full border border-white/50 bg-white/90 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[#42634f] backdrop-blur">
                      {item.category}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col p-6">
                    <h3 className="font-serif text-xl font-bold leading-snug text-[var(--forest)]">
                      {item.title}
                    </h3>

                    <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
                      {item.description}
                    </p>

                    <div className="mt-auto flex items-center justify-between gap-3 border-t border-[var(--line)] pt-5">
                      <span className="text-[11px] font-medium text-[var(--muted)]">
                        {formatFreebieSize(item.fileSize)}
                      </span>

                      <a
                        href={`/api/freebies/${encodeURIComponent(item.id)}/download`}
                        download
                        className="inline-flex items-center gap-2 rounded-full bg-[var(--forest)] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[var(--sage-dark)]"
                      >
                        Download PDF
                        <span aria-hidden="true">&darr;</span>
                      </a>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            {visibleFreebiesCount < freebies.length && (
            <LoadMoreButton
              label="Load More Freebies"
              onClick={() => setVisibleFreebiesCount((count) => count + 3)}
            />
          )}
          </div>
        </section>
      )}
      {/* Therapy resources */}
      <section className="pb-16 sm:pb-20 pt-4">
        <div className="mx-auto max-w-[1240px] px-4">
          <SectionTitle
            eyebrow="Helpful Guides"
            title="Therapy Resources"
            sub="Resources that help you find effective solutions to struggles such as anxiety, depression and stress. Help is just a click away."
          />

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {therapyResources.slice(0, 8).map((post, index) => (
              <article
                key={post.title}
                className="group flex flex-col overflow-hidden rounded-[28px] border border-[var(--line)] bg-white shadow-[0_14px_34px_-18px_rgba(31,61,52,0.28)] transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_28px_54px_-20px_rgba(31,61,52,0.4)]"
              >
                <Cover
                  src={post.image}
                  tag={post.tag}
                  idx={index}
                  className="aspect-[16/10] w-full"
                  imageUrl={post.imageUrl}
                  imageAlt={post.imageAlt || post.title}
                  imageFit="contain"
                />

                <div className="flex flex-1 flex-col p-3">
                  <h3 className="font-serif text-[16px] font-bold leading-snug text-[var(--forest)]">
                    <Link href={post.href || "/blogs"}>
                      <TitleU>{post.title}</TitleU>
                    </Link>
                  </h3>

                  <p className="mt-2 text-[12px] leading-relaxed text-[var(--muted)]">
                    {post.excerpt}
                  </p>

                  <ReadLink href={post.href || "/blogs"} />
                </div>
              </article>
            ))}
          </div>

          {therapyResources.length > 8 && (
            <PageLinkButton href="/therapy-resources" label="Explore More" />
          )}
        </div>
      </section>
    </div>
  );
}


































































