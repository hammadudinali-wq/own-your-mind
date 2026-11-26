
"use client";

import { memo, useEffect, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import Link from "next/link";
import HomeNewsletterSubscribe from "@/components/sections/HomeNewsletterSubscribe";
import HomePersonalStories from "@/components/sections/HomePersonalStories";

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

type ApiQuiz = {
  id: string;
  title: string;
  slug: string;
  description: string;
  category: string;
  estimatedMinutes: number;
};

type QuizzesApiResponse = {
  success: boolean;
  quizzes?: ApiQuiz[];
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
  { label: "Home", href: "/" },
  { label: "Blogs", href: "/blogs" },
  { label: "Personal Stories", href: "/personal-stories" },
  { label: "Freebies", href: "/freebies" },
  { label: "Quiz", href: "#quizzes" },
  { label: "Podcast", href: "#podcasts" },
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
}: {
  src: string;
  idx: number;
  tag?: string;
  className?: string;
  imageUrl?: string;
  imageAlt?: string;
}) {
  const [a, b] = covers[idx % covers.length];

  return (
    <div
      className={`relative overflow-hidden ${className}`}
      style={{ background: `linear-gradient(135deg, ${a}, ${b})` }}
    >
      {imageUrl || src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={imageUrl || `/images/${src}.jpg`}
          alt={imageAlt}
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
      ) : null}

      <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent" />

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
  return (
    <div className="mx-auto mb-12 max-w-[780px] text-center">
      <span className="inline-block rounded-full border border-[#6f9a86]/40 bg-white px-4 py-1.5 text-[12px] font-bold uppercase tracking-[0.2em] text-[var(--sage-dark)]">
        {eyebrow}
      </span>
      <h2 className="mt-5 font-serif text-[40px] font-bold leading-[1.15] text-[var(--forest)] md:text-[46px]">
        {title}
      </h2>
      <div className="mx-auto mt-5 h-1 w-14 rounded-full bg-[var(--gold)]" />
      {sub && <p className="mt-5 text-[17px] leading-relaxed text-[var(--muted)]">{sub}</p>}
    </div>
  );
}

function PostCard({ post, idx }: { post: Post; idx: number }) {
  const href = post.href || "#";

  return (
    <article className="group flex flex-col overflow-hidden rounded-[28px] border border-[var(--line)] bg-white shadow-[0_14px_34px_-18px_rgba(31,61,52,0.28)] transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_28px_54px_-20px_rgba(31,61,52,0.4)]">
      <Link href={href} className="block">
        <Cover
          src={post.image}
          imageUrl={post.imageUrl}
          imageAlt={post.imageAlt}
          tag={post.tag}
          idx={idx}
          className="aspect-[16/10] w-full"
        />
      </Link>

      <div className="flex flex-1 flex-col p-6">
        <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-[var(--muted)]">
          {post.date}
        </p>

        <h3 className="mt-3 font-serif text-[22px] font-bold leading-snug text-[var(--forest)]">
          <Link href={href}>
            <TitleU>{post.title}</TitleU>
          </Link>
        </h3>

        <ReadLink href={href} />
      </div>
    </article>
  );
}

function FeaturedCard({ post }: { post: Post }) {
  const href = post.href || "#";

  return (
    <article className="group grid overflow-hidden rounded-[32px] border border-[var(--line)] bg-white shadow-[0_22px_50px_-24px_rgba(31,61,52,0.35)] transition-shadow duration-300 hover:shadow-[0_32px_64px_-24px_rgba(31,61,52,0.45)] lg:grid-cols-[1.15fr_1fr]">
      <Link href={href} className="block h-full">
        <Cover
          src={post.image}
          imageUrl={post.imageUrl}
          imageAlt={post.imageAlt}
          tag="Featured"
          idx={0}
          className="h-full min-h-[300px] w-full"
        />
      </Link>

      <div className="flex flex-col justify-center p-8 md:p-12">
        <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-[var(--muted)]">
          {post.tag} <span className="mx-2">ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â¢</span> {post.date}
        </p>

        <h3 className="mt-4 font-serif text-[34px] font-bold leading-[1.15] text-[var(--forest)] md:text-[40px]">
          <Link href={href}>
            <TitleU>{post.title}</TitleU>
          </Link>
        </h3>

        {post.excerpt && (
          <p className="mt-4 text-[16px] leading-relaxed text-[var(--muted)]">
            {post.excerpt}
          </p>
        )}

        <div className="mt-2 flex">
          <ReadLink href={href} />
        </div>
      </div>
    </article>
  );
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
      <div className="relative mx-auto min-h-[300px] max-w-[1240px] overflow-hidden rounded-[32px] bg-[#1f3d34] shadow-[0_34px_70px_-34px_rgba(31,61,52,0.7)]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/ad-1.jpg"
          alt=""
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover md:left-[38%] md:w-[62%]"
        />

        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(90deg, #1f3d34 0%, #1f3d34 38%, rgba(31,61,52,0.85) 52%, rgba(31,61,52,0) 100%)",
          }}
        />

        <div className="absolute inset-0 bg-[#1f3d34]/70 md:hidden" />

        <div className="absolute right-5 top-4 z-10">
          <AdTag />
        </div>

        <div className="relative z-10 flex min-h-[300px] max-w-[620px] flex-col justify-center p-9 md:p-14">
          <span className="flex items-center gap-2 text-[13px] font-bold uppercase tracking-[0.22em] text-[#e8b88a]">
            <LeafLogo />
            MindEase
          </span>

          <h3 className="mt-4 font-serif text-[34px] font-bold leading-[1.12] text-white md:text-[42px]">
            Talk to a licensed therapist, from the comfort of home.
          </h3>

          <p className="mt-4 max-w-[460px] text-[16px] leading-relaxed text-white/80">
            Private video sessions that fit your schedule. Your first consultation is on us.
          </p>

          <div className="mt-7">
            <Btn href="#" tone="light">
              Start Free Consultation
            </Btn>
          </div>
        </div>
      </div>
    </section>
  );
}

function AdSlim() {
  return (
    <section className="px-4 pb-24">
      <div className="mx-auto grid max-w-[1240px] items-center gap-6 rounded-[28px] border border-[var(--line)] bg-white p-4 shadow-[0_20px_44px_-26px_rgba(31,61,52,0.35)] md:grid-cols-[260px_1fr_auto] md:p-5">
        <div className="relative h-[150px] overflow-hidden rounded-2xl">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/ad-2.jpg"
            alt=""
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover"
          />
        </div>

        <div>
          <AdTag dark={false} />
          <h3 className="mt-3 font-serif text-[26px] font-bold leading-snug text-[var(--forest)]">
            SereneBox: a monthly self-care box, delivered to your door.
          </h3>
          <p className="mt-2 text-[15px] leading-relaxed text-[var(--muted)]">
            Herbal teas, journals and small rituals picked by wellness experts.
          </p>
        </div>

        <div className="md:pr-4">
          <Btn href="#">Shop the Box</Btn>
        </div>
      </div>
    </section>
  );
}

function AdDark() {
  return (
    <section className="px-4 py-20">
      <div className="relative mx-auto grid max-w-[1240px] overflow-hidden rounded-[32px] bg-gradient-to-br from-[#16322a] via-[#1f3d34] to-[#3f6b5a] shadow-[0_34px_70px_-34px_rgba(31,61,52,0.7)] md:grid-cols-2">
        <div className="relative z-10 flex flex-col justify-center p-9 md:p-14">
          <div className="flex items-center gap-3">
            <span className="rounded-full bg-[#e8b88a] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-[#1f3d34]">
              New
            </span>
            <AdTag />
          </div>

          <h3 className="mt-5 font-serif text-[34px] font-bold leading-[1.12] text-white md:text-[42px]">
            Track your mood in sixty seconds.
          </h3>

          <p className="mt-4 max-w-[440px] text-[16px] leading-relaxed text-white/80">
            Calmly is a simple mood journal that turns small daily check-ins into gentle insights.
          </p>

          <div className="mt-7">
            <Btn href="#" tone="light">
              Download Free
            </Btn>
          </div>
        </div>

        <div className="relative min-h-[260px]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/ad-3.jpg"
            alt=""
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover"
          />

          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(90deg, rgba(31,61,52,0.95) 0%, rgba(31,61,52,0) 55%)",
            }}
          />
        </div>
      </div>
    </section>
  );
}

/* ---------- HEADER ---------- */
const Header = memo(function Header() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-[#dfe7e1]/80 bg-[#fbfaf6]/95 shadow-[0_8px_30px_-22px_rgba(31,61,52,0.45)] backdrop-blur-xl">
      <div className="mx-auto flex min-h-[82px] max-w-[1380px] items-center justify-between gap-5 px-5 py-3 lg:px-10">
        <Link href="/" className="group flex shrink-0 items-center gap-3">
          <span className="relative flex h-11 w-11 items-center justify-center rounded-full border border-[#b9825a]/40 bg-[#eaf2ec] text-[#3f6b5a] transition-all duration-300 group-hover:border-[#b9825a] group-hover:bg-[#f3e8db]">
            <LeafLogo />
          </span>

          <span className="flex flex-col">
            <span className="font-serif text-[19px] font-bold leading-tight tracking-[0.04em] text-[#1f3d34] sm:text-[21px]">
              OWN YOUR MIND
            </span>
            <span className="mt-1 text-[9px] font-semibold uppercase tracking-[0.27em] text-[#829087]">
              Calm Reads for Restless Minds
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex">
          {navLinks.map((l) => (
            <Link
              key={l.label}
              href={l.href}
              className="group relative rounded-full px-3.5 py-3 text-[13px] font-semibold tracking-[0.02em] text-[#40564b] transition-colors duration-300 hover:bg-[#eaf2ec] hover:text-[#1f3d34] xl:px-4 xl:text-[14px]"
            >
              {l.label}
              <span className="absolute bottom-1.5 left-1/2 h-[2px] w-0 -translate-x-1/2 rounded-full bg-gradient-to-r from-[#b9825a] to-[#e8b88a] transition-all duration-300 ease-out group-hover:w-1/2" />
            </Link>
          ))}

          <div className="group relative">
            <button
              type="button"
              className="flex items-center gap-2 rounded-full px-4 py-3 text-[14px] font-semibold text-[#40564b] transition-colors hover:bg-[#eaf2ec] hover:text-[#1f3d34]"
            >
              More
              <svg
                className="transition-transform duration-300 group-hover:rotate-180"
                width="12"
                height="12"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </button>

            <div className="invisible absolute right-0 top-full z-50 w-[190px] translate-y-2 rounded-2xl border border-[#dfe7e1] bg-[#fffefa] p-2 opacity-0 shadow-[0_20px_45px_-18px_rgba(31,61,52,0.3)] transition-all duration-200 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
              <Link
                href="/about"
                className="block rounded-xl px-4 py-3 text-[14px] font-medium text-[#40564b] transition-colors hover:bg-[#eaf2ec] hover:text-[#1f3d34]"
              >
                About Us
              </Link>
              <Link
                href="/contact"
                className="block rounded-xl px-4 py-3 text-[14px] font-medium text-[#40564b] transition-colors hover:bg-[#eaf2ec] hover:text-[#1f3d34]"
              >
                Contact Us
              </Link>
            </div>
          </div>

          <Link
            href="/write-a-story"
            className="ml-3 inline-flex items-center gap-2 rounded-full bg-gradient-to-b from-[#3f6b5a] to-[#1f3d34] px-5 py-3 text-[13px] font-bold text-white shadow-[0_10px_22px_-12px_rgba(31,61,52,0.8)] ring-1 ring-inset ring-white/20 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_15px_28px_-12px_rgba(31,61,52,0.65)]"
          >
            Write A Story
            <ArrowIcon size={14} />
          </Link>
        </nav>

        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          className="flex h-11 w-11 items-center justify-center rounded-full border border-[#dfe7e1] bg-white text-[#1f3d34] transition-all hover:border-[#b9825a]/60 hover:bg-[#eaf2ec] lg:hidden"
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
            {[
              ...navLinks,
              { label: "About Us", href: "/about" },
              { label: "Contact Us", href: "/contact" },
              { label: "Write A Story", href: "/write-a-story" },
            ].map((l) => (
              <Link
                key={l.label}
                href={l.href}
                onClick={() => setOpen(false)}
                className="flex items-center justify-between rounded-xl px-4 py-3.5 text-[14px] font-semibold text-[#40564b] transition-all hover:bg-[#eaf2ec] hover:text-[#1f3d34]"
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
    <section className="relative overflow-hidden bg-gradient-to-br from-[#16322a] via-[#3f6b5a] to-[#6f9a86] pb-40 pt-44 text-center text-white">
      <div
        className="pointer-events-none absolute inset-0 opacity-60"
        style={{
          backgroundImage: "radial-gradient(rgba(255,255,255,0.14) 1px, transparent 1px)",
          backgroundSize: "28px 28px",
        }}
      />

      <div className="pointer-events-none absolute -left-24 top-16 h-80 w-80 rounded-full bg-white/10 blur-3xl" />
      <div className="pointer-events-none absolute -right-24 bottom-10 h-96 w-96 rounded-full bg-[#e8b88a]/20 blur-3xl" />

      <div className="relative mx-auto max-w-[920px] px-4">
        <span className="inline-flex items-center gap-2.5 rounded-full border border-white/25 bg-white/10 px-5 py-2 text-[13px] font-semibold uppercase tracking-[0.22em] text-white/90 backdrop-blur-sm">
          <LeafLogo />
          Welcome to OWN YOUR MIND
        </span>

        <h1 className="mt-8 font-serif text-[56px] font-bold leading-[1.05] md:text-[84px]">
          Just Breathe
          <br />
          And{" "}
          <span className="bg-gradient-to-r from-[#f9ead9] to-[#e8b88a] bg-clip-text text-transparent">
            Relax...
          </span>
        </h1>

        <p className="mx-auto mt-6 max-w-[620px] text-[18px] leading-relaxed text-white/80">
          Calm reads, honest stories and gentle tools for a lighter mind.
        </p>

        <div className="mt-9 flex flex-wrap justify-center gap-4">
          <Btn href="/blogs" tone="light">
            Explore Blogs
          </Btn>

          <Link
            href="#quizzes"
            className="group inline-flex items-center gap-4 rounded-full border border-white/40 bg-white/10 py-2.5 pl-8 pr-2.5 text-[15px] font-semibold text-white backdrop-blur-sm transition-all duration-300 hover:-translate-y-0.5 hover:bg-white/20"
          >
            Take a Quiz
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/20 transition-transform duration-300 group-hover:translate-x-0.5">
              <ArrowIcon />
            </span>
          </Link>
        </div>

        <div className="mx-auto mt-14 max-w-[820px] rounded-[28px] border border-white/20 bg-white/10 p-7 backdrop-blur-md">
          <h2 className="font-serif text-[26px] font-bold md:text-[30px]">
            How Are You Feeling Today?
          </h2>

          <div className="mt-5 flex flex-wrap justify-center gap-3">
            {moods.map((m) => (
              <Link
                key={m}
                href={`/blogs?search=${encodeURIComponent(m)}`}
                className="flex items-center gap-2.5 rounded-full bg-white/90 px-5 py-2.5 text-[15px] font-semibold text-[#1f3d34] transition-all hover:-translate-y-0.5 hover:bg-[#e8b88a]"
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

        <div className="mx-auto mb-10 flex w-fit rounded-full bg-white p-1.5 shadow-sm">
          {(["podcasts", "webinars"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`rounded-full px-9 py-2.5 text-[15px] font-semibold capitalize transition-all ${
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
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {items.map((p, i) => (
              <article
                key={p.href + p.title}
                className="group overflow-hidden rounded-[28px] bg-white shadow-[0_14px_34px_-18px_rgba(31,61,52,0.28)] transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_28px_54px_-20px_rgba(31,61,52,0.4)]"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#e8ece5]">
                  {p.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={p.imageUrl}
                      alt={p.title}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <Cover
                      src={p.image}
                      tag={p.tag}
                      idx={i + 2}
                      className="h-full w-full"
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

                <div className="p-5">
                  <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-[var(--muted)]">
                    {p.date}
                  </p>

                  <h3 className="mt-2 font-serif text-[18px] font-bold leading-snug text-[var(--forest)]">
                    <Link href={p.href}>
                      <TitleU>{p.title}</TitleU>
                    </Link>
                  </h3>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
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
              href: `/blogs/${resource.slug}`,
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

  const [quizzes, setQuizzes] = useState<ApiQuiz[]>([]);
  const [quizzesLoading, setQuizzesLoading] = useState(true);
  const [quizzesError, setQuizzesError] = useState(false);

  const [freebies, setFreebies] = useState<ApiFreebie[]>([]);
  const [freebiesLoading, setFreebiesLoading] = useState(true);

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
            href: `/blogs/${encodeURIComponent(post.slug)}`,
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

    async function loadQuizzes() {
      try {
        setQuizzesLoading(true);
        setQuizzesError(false);

        const response = await fetch("/api/public/quizzes", {
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error("Failed to fetch published quizzes.");
        }

        const result = (await response.json()) as QuizzesApiResponse;

        if (!result.success || !Array.isArray(result.quizzes)) {
          throw new Error(result.message || "Invalid quizzes response.");
        }

        const publishedQuizzes = result.quizzes.filter(
          (quiz) => Boolean(quiz.title && quiz.slug)
        );

        if (active) {
          setQuizzes(publishedQuizzes);
        }
      } catch (error) {
        console.error("Home page quizzes error:", error);

        if (active) {
          setQuizzesError(true);
          setQuizzes([]);
        }
      } finally {
        if (active) {
          setQuizzesLoading(false);
        }
      }
    }

    loadQuizzes();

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
  const featured = blogs[0];
  const restBlogs = blogs.slice(1);

  return (
    <div style={THEME} className="bg-[var(--bg)] text-[var(--ink)]">
      <Header />
      <Hero />

      {/* Blogs */}
      <section className="py-24">
        <div className="mx-auto max-w-[1240px] px-4">
          <SectionTitle
            eyebrow="Latest Reads"
            title="Curated & Brewed Over Coffee"
            sub="Immerse yourself in our posts and be swept away to a world that is separate from yours, unraveling from the stress and problems you carry."
          />

          {blogsLoading ? (
            <div className="rounded-[28px] border border-[var(--line)] bg-white px-6 py-16 text-center">
              <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-[#dfe7e1] border-t-[#3f6b5a]" />
              <p className="mt-5 text-[15px] font-semibold text-[var(--muted)]">
                Loading latest articles...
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
          ) : featured ? (
            <>
              <FeaturedCard post={featured} />

              {restBlogs.length > 0 && (
                <div className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
                  {restBlogs.map((post, index) => (
                    <PostCard
                      key={post.href || post.title}
                      post={post}
                      idx={index + 1}
                    />
                  ))}
                </div>
              )}
            </>
          ) : (
            <div className="rounded-[28px] border border-[var(--line)] bg-white px-6 py-16 text-center">
              <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[var(--soft)] text-[var(--sage-dark)]">
                <LeafLogo />
              </span>

              <h3 className="mt-5 font-serif text-[28px] font-bold text-[var(--forest)]">
                New Reads Coming Soon
              </h3>

              <p className="mx-auto mt-3 max-w-[480px] text-[15px] leading-relaxed text-[var(--muted)]">
                We are preparing thoughtful articles for you. Check back soon for our latest reads.
              </p>
            </div>
          )}

          <div className="mt-14 text-center">
            <Btn href="/blogs">View All Blogs</Btn>
          </div>
        </div>
      </section>

      <AdWide />

      {/* Quizzes */}
      <section id="quizzes" className="bg-[var(--soft)] py-24">
        <div className="mx-auto max-w-[1040px] px-4">
          <SectionTitle
            eyebrow="Free Quizzes"
            title="Discover Your True Self"
            sub="Our free quizzes can help you explore your interests, habits, and personal growth."
          />

          {quizzesLoading ? (
            <div className="rounded-3xl border border-white bg-white px-6 py-14 text-center shadow-sm">
              <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-[#dfe7e1] border-t-[#3f6b5a]" />
              <p className="mt-4 text-sm font-semibold text-[var(--muted)]">
                Loading published quizzes...
              </p>
            </div>
          ) : quizzesError ? (
            <div className="rounded-3xl border border-white bg-white px-6 py-12 text-center">
              <h3 className="font-serif text-2xl font-bold text-[var(--forest)]">
                Quizzes Could Not Be Loaded
              </h3>
              <p className="mt-3 text-sm text-[var(--muted)]">
                Please refresh the page and try again.
              </p>
            </div>
          ) : quizzes.length === 0 ? (
            <div className="rounded-3xl border border-white bg-white px-6 py-12 text-center">
              <h3 className="font-serif text-2xl font-bold text-[var(--forest)]">
                New Quizzes Coming Soon
              </h3>
              <p className="mt-3 text-sm text-[var(--muted)]">
                We are preparing interesting quizzes for you. Please check back soon.
              </p>
            </div>
          ) : (
            <div className="grid gap-5 md:grid-cols-2">
              {quizzes.map((quiz, i) => (
                <Link
                  key={quiz.id}
                  href={`/quizzes/${encodeURIComponent(quiz.slug)}`}
                  className="group flex items-center gap-5 rounded-3xl border border-white bg-white p-5 shadow-[0_14px_34px_-20px_rgba(31,61,52,0.32)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_26px_48px_-20px_rgba(31,61,52,0.4)]"
                >
                  <span
                    className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl font-serif text-[20px] font-bold text-[#1f3d34]"
                    style={{
                      background: `linear-gradient(135deg, ${covers[i % covers.length][0]}, ${covers[i % covers.length][1]})`,
                    }}
                  >
                    {String(i + 1).padStart(2, "0")}
                  </span>

                  <span className="min-w-0 flex-1">
                    <span className="block text-[16px] font-semibold leading-snug text-[var(--ink)]">
                      <TitleU>{quiz.title}</TitleU>
                    </span>
                    <span className="mt-2 block text-xs text-[var(--muted)]">
                      {quiz.category || "Self-Discovery"} Ã‚Â· {quiz.estimatedMinutes || 3} min
                    </span>
                  </span>

                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#b9825a]/50 text-[#b9825a] transition-all duration-300 group-hover:bg-[#b9825a] group-hover:text-white">
                    <ArrowIcon size={14} />
                  </span>
                </Link>
              ))}
            </div>
          )}

          <div className="mt-14 text-center">
            <Btn href="/quizzes">Take More Quizzes</Btn>
          </div>
        </div>
      </section>
      {/* Community Personal Stories */}
      <HomePersonalStories />

      <AdSlim />

      {/* Write story banner */}
      <section id="write" className="px-4 pb-24">
        <div className="relative mx-auto max-w-[1240px] overflow-hidden rounded-[36px] bg-gradient-to-br from-[#16322a] via-[#1f3d34] to-[#3f6b5a] px-8 py-20 text-center text-white md:px-20">
          <div className="pointer-events-none absolute -left-16 -top-16 h-64 w-64 rounded-full bg-white/10" />
          <div className="pointer-events-none absolute -bottom-20 -right-10 h-72 w-72 rounded-full bg-[#e8b88a]/20" />

          <div className="relative">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-white/25 bg-white/10">
              <LeafLogo className="h-6 w-6" />
            </span>

            <h2 className="mt-5 font-serif text-[40px] font-bold md:text-[46px]">
              We Love to Hear Your Story
            </h2>

            <p className="mx-auto mt-5 max-w-[760px] text-[17px] leading-relaxed text-white/85">
              Motivate and uplift others through your stories. Your personal narratives can become a beacon of hope,
              resilience and courage, and inspire others to come out stronger and braver.
            </p>

            <div className="mt-9">
              <Btn href="#" tone="light">
                Write Your Story
              </Btn>
            </div>
          </div>
        </div>
      </section>

      <PodcastSection />

      <AdDark />

      {/* Published Freebies */}
      {!freebiesLoading && freebies.length > 0 && (
        <section id="freebies" className="bg-[var(--soft)] py-24">
          <div className="mx-auto max-w-[1240px] px-4">
            <SectionTitle
              eyebrow="Free Resources"
              title="Tools to Support Your Growth"
              sub="Explore our thoughtfully created journals, worksheets and downloadable resources to support your personal growth."
            />

            <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {freebies.slice(0, 3).map((item) => (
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

                    <p className="mt-3 line-clamp-3 min-h-[72px] text-sm leading-6 text-[var(--muted)]">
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
                        <span aria-hidden="true">â†“</span>
                      </a>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            <div className="mt-12 text-center">
              <Btn href="/freebies">Explore All Freebies</Btn>
            </div>
          </div>
        </section>
      )}
      {/* We are here for you */}
      <section className="bg-[var(--soft)] px-4 py-24">
        <div className="mx-auto max-w-[920px] rounded-[36px] bg-white px-8 py-16 text-center shadow-[0_30px_60px_-30px_rgba(31,61,52,0.35)] md:px-16">
          <div className="mb-6 flex items-center justify-center gap-4 text-[#6f9a86]">
            <span className="h-px w-14 bg-[#6f9a86]/50" />
            <LeafLogo className="h-7 w-7" />
            <span className="h-px w-14 bg-[#6f9a86]/50" />
          </div>

          <h2 className="font-serif text-[40px] font-bold text-[var(--forest)] md:text-[44px]">
            We Are Here For You
          </h2>

          <div className="mx-auto mt-5 h-1 w-14 rounded-full bg-[var(--gold)]" />

          <p className="mt-6 text-[17px] leading-relaxed text-[var(--muted)]">
            A self-improvement project focused on personal productivity, motivation and self education. Our goal is to
            create an environment of mutual support, where people from across the globe can meet to work through
            anxiety, negative thinking, stress, moodiness and other struggles.
          </p>

          <div className="mt-9">
            <Btn href="/about">Learn More About OWN YOUR MIND</Btn>
          </div>
        </div>
      </section>

      {/* As seen on */}
      <section className="py-20">
        <div className="mx-auto max-w-[1240px] px-4">
          <h2 className="mb-10 text-center text-[13px] font-bold uppercase tracking-[0.3em] text-[var(--muted)]">
            As Seen On
          </h2>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {[1, 2, 3, 4, 5, 6].map((number) => (
              <div
                key={number}
                className="flex h-20 items-center justify-center rounded-2xl border border-dashed border-[#6f9a86]/60 bg-white/70 text-[13px] font-semibold text-[var(--muted)]"
              >
                Media Logo {number}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Therapy resources */}
      <section className="pb-24 pt-4">
        <div className="mx-auto max-w-[1240px] px-4">
          <SectionTitle
            eyebrow="Helpful Guides"
            title="Therapy Resources"
            sub="Resources that help you find effective solutions to struggles such as anxiety, depression and stress. Help is just a click away."
          />

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {therapyResources.map((post, index) => (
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
                />

                <div className="flex flex-1 flex-col p-5">
                  <h3 className="font-serif text-[19px] font-bold leading-snug text-[var(--forest)]">
                    <Link href={post.href || "/blogs"}>
                      <TitleU>{post.title}</TitleU>
                    </Link>
                  </h3>

                  <p className="mt-3 text-[14px] leading-relaxed text-[var(--muted)]">
                    {post.excerpt}
                  </p>

                  <ReadLink href={post.href || "/blogs"} />
                </div>
              </article>
            ))}
          </div>

          <div className="mt-14 text-center">
            <Btn href="/blogs">View All Resources</Btn>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative bg-[var(--forest)] text-white">
        <div className="h-1 w-full bg-gradient-to-r from-[#6f9a86] via-[#e8b88a] to-[#6f9a86]" />

        <div className="mx-auto grid grid-cols-1 max-w-[1240px] gap-12 px-4 py-16 lg:grid-cols-[1.2fr_1fr_1fr_1.4fr]">
          <div>
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-white/10">
                <LeafLogo />
              </span>

              <span className="font-serif text-[28px] font-bold tracking-tight">
                OWN YOUR MIND
              </span>
            </div>

            <p className="mt-5 text-[15px] leading-relaxed text-white/70">
              Calm reads for restless minds, delivered every day.
            </p>
          </div>

          <div>
            <h3 className="text-[15px] font-bold uppercase tracking-[0.18em] text-[var(--gold)]">
              Quick Links
            </h3>

            <ul className="mt-5 space-y-3 text-[15px] text-white/75">
              {[
                { label: "About Us", href: "/about" },
                { label: "Stories", href: "/personal-stories" },
                { label: "Freebies", href: "/freebies" },
                { label: "Contact us", href: "/contact" },
              ].map((item) => (
                <li key={item.label}>
                  <Link href={item.href} className="transition-colors hover:text-white">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-[15px] font-bold uppercase tracking-[0.18em] text-[var(--gold)]">
              Follow us on
            </h3>

            <div className="mt-5 flex flex-wrap gap-3">
              {socials.filter((social) => Boolean(socialLinks[social.label.toLowerCase()]?.trim())).map((social) => (
                <a
                  key={social.label}
                  href={socialLinks[social.label.toLowerCase()]}
                  target="_blank"
        rel="noopener noreferrer"
        aria-label={social.label}
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition-all hover:-translate-y-0.5 hover:bg-[#e8b88a] hover:text-[#1f3d34]"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                    <path d={social.path} />
                  </svg>
                </a>
              ))}
            </div>
          </div>

          <HomeNewsletterSubscribe />
        </div>

        <div className="border-t border-white/15">
          <div className="mx-auto max-w-[1240px] px-4 py-7 text-center text-[13px] leading-relaxed text-white/60">
            <p>Copyright Ãƒâ€šÃ‚Â© 2026 OWN YOUR MIND. All rights reserved.</p>

            <p className="mt-2">
              Disclaimer: Content on OWN YOUR MIND is for information purposes only and is not a substitute for
              professional medical advice. Please consult a qualified professional for any health concerns.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}













