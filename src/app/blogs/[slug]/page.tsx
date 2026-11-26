
import { Fragment, Suspense } from "react";
import type { CSSProperties, ReactNode } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";

import SiteHeader from "@/components/site/SiteHeader";
import SiteFooter from "@/components/site/SiteFooter";

import {
  formatDate,
  getPublishedPostBySlug,
  getRelatedPosts,
} from "@/lib/public-posts";

import type {
  PublicPost,
  TipTapNode,
} from "@/lib/public-posts";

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

const gradients = [
  ["#cfe5d6", "#9fc7b3"],
  ["#f6dcc1", "#e8b88a"],
  ["#d9e4f2", "#a9c1e3"],
  ["#eadcf0", "#c9aedb"],
  ["#f4e3e3", "#e3b5b5"],
  ["#fdf0c8", "#f0d27d"],
];

function gradientFor(text: string) {
  let sum = 0;

  for (let i = 0; i < text.length; i++) {
    sum += text.charCodeAt(i);
  }

  const [a, b] = gradients[sum % gradients.length];

  return `linear-gradient(135deg, ${a}, ${b})`;
}

/* ---------- HELPERS ---------- */

function safeUrl(value: unknown): string | null {
  if (typeof value !== "string") return null;

  const url = value.trim();

  return /^(https?:\/\/|mailto:|#|\/(?!\/))/i.test(url)
    ? url
    : null;
}

function getNodeText(node: TipTapNode): string {
  if (typeof node.text === "string") {
    return node.text;
  }

  return (node.content ?? [])
    .map(getNodeText)
    .join("");
}

type HeadingItem = {
  id: string;
  text: string;
  level: number;
};

/* ---------- AUTOMATIC TABLE OF CONTENTS ---------- */

function collectHeadings(
  nodes: TipTapNode[] | undefined,
  prefix: string
): HeadingItem[] {
  const headings: HeadingItem[] = [];

  (nodes ?? []).forEach((node, index) => {
    const key = `${prefix}-${index}`;

    if (node.type === "heading") {
      const level = Number(node.attrs?.level ?? 2);
      const text = getNodeText(node).trim();

      if (level >= 2 && level <= 4 && text) {
        headings.push({
          id: `section-${key}`,
          text,
          level,
        });
      }
    }

    if (node.content?.length) {
      headings.push(
        ...collectHeadings(node.content, key)
      );
    }
  });

  return headings;
}

/* ---------- RICH CONTENT: TIPTAP ---------- */

function renderText(
  node: TipTapNode,
  key: string
): ReactNode {
  let element: ReactNode = node.text ?? "";

  for (const mark of node.marks ?? []) {
    switch (mark.type) {
      case "bold":
        element = (
          <strong className="font-bold text-[var(--forest)]">
            {element}
          </strong>
        );
        break;

      case "italic":
        element = <em>{element}</em>;
        break;

      case "underline":
        element = <u>{element}</u>;
        break;

      case "strike":
        element = <s>{element}</s>;
        break;

      case "code":
        element = (
          <code className="rounded-md bg-[#eaf2ec] px-1.5 py-0.5 font-mono text-[0.9em] text-[var(--sage-dark)]">
            {element}
          </code>
        );
        break;

      case "link": {
        const href = safeUrl(mark.attrs?.href);

        if (href) {
          const external = /^https?:/i.test(href);

          element = (
            <a
              href={href}
              {...(external
                ? {
                    target: "_blank",
                    rel: "noopener noreferrer",
                  }
                : {})}
              className="font-semibold text-[var(--sage-dark)] underline decoration-[#b9825a] underline-offset-4 transition-colors hover:text-[var(--coffee)]"
            >
              {element}
            </a>
          );
        }

        break;
      }

      default:
        break;
    }
  }

  return <Fragment key={key}>{element}</Fragment>;
}

function renderNodes(
  nodes: TipTapNode[] | undefined,
  prefix: string
): ReactNode[] {
  return (nodes ?? []).map((node, index) =>
    renderNode(node, `${prefix}-${index}`)
  );
}

function renderNode(
  node: TipTapNode,
  key: string
): ReactNode {
  const kids = renderNodes(node.content, key);

  switch (node.type) {
    case "text":
      return renderText(node, key);

    case "paragraph":
      if (!node.content || node.content.length === 0) {
        return null;
      }

      return (
        <p
          key={key}
          className="mb-7 text-[17px] leading-[1.95] tracking-[0.005em] text-[#405149] md:text-[18px]"
        >
          {kids}
        </p>
      );

    case "heading": {
      const level = Number(node.attrs?.level ?? 2);
      const headingId = `section-${key}`;

      if (level <= 2) {
        return (
          <h2
            key={key}
            id={headingId}
            className="mb-5 mt-14 scroll-mt-28 border-b border-[var(--line)] pb-4 font-serif text-[29px] font-bold leading-[1.25] text-[var(--forest)] md:text-[36px]"
          >
            {kids}
          </h2>
        );
      }

      if (level === 3) {
        return (
          <h3
            key={key}
            id={headingId}
            className="mb-4 mt-11 scroll-mt-28 font-serif text-[25px] font-bold leading-snug text-[var(--forest)] md:text-[29px]"
          >
            {kids}
          </h3>
        );
      }

      return (
        <h4
          key={key}
          id={headingId}
          className="mb-3 mt-9 scroll-mt-28 font-serif text-[21px] font-bold leading-snug text-[var(--forest)] md:text-[23px]"
        >
          {kids}
        </h4>
      );
    }

    case "bulletList":
      return (
        <ul
          key={key}
          className="mb-8 ml-6 list-disc space-y-3 text-[17px] leading-[1.85] text-[#405149] marker:text-[#b9825a] md:text-[18px]"
        >
          {kids}
        </ul>
      );

    case "orderedList":
      return (
        <ol
          key={key}
          className="mb-8 ml-6 list-decimal space-y-3 text-[17px] leading-[1.85] text-[#405149] marker:font-bold marker:text-[#b9825a] md:text-[18px]"
        >
          {kids}
        </ol>
      );

    case "listItem":
      return (
        <li key={key} className="[&>p]:mb-1">
          {kids}
        </li>
      );

    case "blockquote":
      return (
        <blockquote
          key={key}
          className="my-10 rounded-r-2xl border-l-[5px] border-[#b9825a] bg-[#eaf2ec] px-6 py-7 font-serif text-[21px] italic leading-[1.7] text-[var(--forest)] md:px-9 md:text-[24px] [&>p]:mb-0"
        >
          {kids}
        </blockquote>
      );

    case "codeBlock":
      return (
        <pre
          key={key}
          className="mb-8 overflow-x-auto rounded-2xl bg-[#16322a] p-5 text-[15px] leading-relaxed text-[#e8f1ea]"
        >
          <code className="font-mono">{kids}</code>
        </pre>
      );

    case "horizontalRule":
      return (
        <hr
          key={key}
          className="my-12 border-[var(--line)]"
        />
      );

    case "hardBreak":
      return <br key={key} />;

    case "image": {
      const src = safeUrl(node.attrs?.src);

      if (!src) return null;

      const alt =
        typeof node.attrs?.alt === "string"
          ? node.attrs.alt
          : "";

      const title =
        typeof node.attrs?.title === "string"
          ? node.attrs.title
          : "";

      return (
        <figure key={key} className="my-10">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={src}
            alt={alt}
            loading="lazy"
            className="w-full rounded-[24px] object-cover"
          />

          {title && (
            <figcaption className="mt-3 text-center text-[14px] text-[var(--muted)]">
              {title}
            </figcaption>
          )}
        </figure>
      );
    }

    default:
      return <Fragment key={key}>{kids}</Fragment>;
  }
}

/* ---------- TABLE OF CONTENTS ---------- */

function TableOfContents({
  headings,
}: {
  headings: HeadingItem[];
}) {
  if (headings.length === 0) return null;

  return (
    <>
      {/* Mobile TOC */}
      <details className="mb-8 overflow-hidden rounded-[22px] border border-[var(--line)] bg-white shadow-sm lg:hidden">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-5 font-semibold text-[var(--forest)]">
          <span className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--soft)] text-[var(--sage-dark)]">
              <svg
                width="19"
                height="19"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              >
                <path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" />
              </svg>
            </span>
            Table of Contents
          </span>

          <span className="text-[12px] text-[var(--muted)]">
            {headings.length} sections
          </span>
        </summary>

        <nav className="border-t border-[var(--line)] px-5 py-4">
          <ol className="space-y-3">
            {headings.map((heading, index) => (
              <li
                key={heading.id}
                className={heading.level > 2 ? "pl-5" : ""}
              >
                <a
                  href={`#${heading.id}`}
                  className="flex gap-3 text-[14px] leading-relaxed text-[var(--muted)] transition-colors hover:text-[var(--sage-dark)]"
                >
                  <span className="font-semibold text-[#b9825a]">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span>{heading.text}</span>
                </a>
              </li>
            ))}
          </ol>
        </nav>
      </details>

      {/* Desktop TOC */}
      <aside className="hidden lg:block">
        <div className="sticky top-28 rounded-[24px] border border-[var(--line)] bg-white p-6 shadow-[0_14px_40px_-25px_rgba(31,61,52,0.35)]">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--soft)] text-[var(--sage-dark)]">
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              >
                <path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" />
              </svg>
            </span>

            <div>
              <h2 className="font-serif text-[19px] font-bold text-[var(--forest)]">
                In This Article
              </h2>
              <p className="mt-0.5 text-[11px] uppercase tracking-[0.13em] text-[var(--muted)]">
                {headings.length} sections
              </p>
            </div>
          </div>

          <div className="my-5 h-px bg-[var(--line)]" />

          <nav aria-label="Table of contents">
            <ol className="space-y-4">
              {headings.map((heading, index) => (
                <li
                  key={heading.id}
                  className={heading.level > 2 ? "pl-5" : ""}
                >
                  <a
                    href={`#${heading.id}`}
                    className="group flex items-start gap-3 text-[13px] leading-[1.65] text-[#64746c] transition-colors hover:text-[var(--sage-dark)]"
                  >
                    <span className="mt-0.5 font-semibold tabular-nums text-[#b9825a]">
                      {String(index + 1).padStart(2, "0")}
                    </span>

                    <span className="border-b border-transparent pb-0.5 transition-colors group-hover:border-[#b9825a]">
                      {heading.text}
                    </span>
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          <div className="mt-7 rounded-2xl bg-[var(--soft)] p-4">
            <p className="font-serif text-[16px] italic leading-relaxed text-[var(--forest)]">
              Take your time. Good ideas deserve your attention.
            </p>
            <p className="mt-2 text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--sage-dark)]">
              OWN YOUR MIND
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}

/* ---------- ICON ---------- */

function ArrowIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <line x1="5" y1="12" x2="19" y2="12" />
      <polyline points="13 6 19 12 13 18" />
    </svg>
  );
}

/* ---------- RELATED CARD ---------- */

function RelatedCard({
  post,
}: {
  post: PublicPost;
}) {
  return (
    <article className="group flex flex-col overflow-hidden rounded-[26px] border border-[var(--line)] bg-white shadow-[0_14px_34px_-18px_rgba(31,61,52,0.28)] transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_28px_54px_-20px_rgba(31,61,52,0.4)]">
      <Link
        href={`/blogs/${post.slug}`}
        className="block"
      >
        <div
          className="relative aspect-[16/10] w-full overflow-hidden"
          style={{
            background: gradientFor(
              post.category || post.title
            ),
          }}
        >
          {post.featuredImage && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={post.featuredImage.url}
              alt={post.featuredImage.altText}
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
          )}

          {post.category && (
            <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#3f6b5a] shadow-sm">
              {post.category}
            </span>
          )}
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-6">
        <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-[var(--muted)]">
          {formatDate(post.publishedAt)}
        </p>

        <h3 className="mt-3 font-serif text-[22px] font-bold leading-snug text-[var(--forest)]">
          <Link href={`/blogs/${post.slug}`}>
            <span className="box-decoration-clone bg-gradient-to-r from-[#b9825a] to-[#b9825a] bg-[length:0%_2px] bg-left-bottom bg-no-repeat pb-1 transition-[background-size] duration-500 group-hover:bg-[length:100%_2px]">
              {post.title}
            </span>
          </Link>
        </h3>

        <Link
          href={`/blogs/${post.slug}`}
          className="mt-auto inline-flex items-center gap-3 pt-6 text-[14px] font-bold text-[#1f3d34]"
        >
          Read Blog

          <span className="flex h-8 w-8 items-center justify-center rounded-full border border-[#b9825a]/50 text-[#b9825a] transition-all duration-300 group-hover:border-[#b9825a] group-hover:bg-[#b9825a] group-hover:text-white">
            <ArrowIcon />
          </span>
        </Link>
      </div>
    </article>
  );
}

/* ---------- SKELETON ---------- */

function ArticleSkeleton() {
  return (
    <div className="mx-auto max-w-[860px] px-4 py-20">
      <div className="h-6 w-32 animate-pulse rounded-full bg-[#e3ebe5]" />
      <div className="mt-6 h-12 w-full animate-pulse rounded-2xl bg-[#e3ebe5]" />
      <div className="mt-3 h-12 w-2/3 animate-pulse rounded-2xl bg-[#e3ebe5]" />
      <div className="mt-10 aspect-[16/9] w-full animate-pulse rounded-3xl bg-[#e3ebe5]" />
    </div>
  );
}

/* ---------- ARTICLE CONTENT ---------- */

async function ArticleContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  await connection();

  const post = await getPublishedPostBySlug(slug);

  if (!post) notFound();

  const related = await getRelatedPosts(post, 3);

  const headings = collectHeadings(
    post.content?.content,
    "c"
  );

  return (
    <>
      {/* ARTICLE HERO */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#16322a] via-[#315b49] to-[#6f9a86] pb-36 pt-12 text-white md:pb-44 md:pt-16">
        <div
          className="pointer-events-none absolute inset-0 opacity-50"
          style={{
            backgroundImage:
              "radial-gradient(rgba(255,255,255,0.14) 1px, transparent 1px)",
            backgroundSize: "28px 28px",
          }}
        />

        <div className="pointer-events-none absolute -left-24 top-6 h-72 w-72 rounded-full bg-white/10 blur-3xl" />

        <div className="pointer-events-none absolute -right-24 bottom-0 h-80 w-80 rounded-full bg-[#e8b88a]/20 blur-3xl" />

        <div className="relative mx-auto max-w-[950px] px-5 text-center">
          <nav
            aria-label="Breadcrumb"
            className="inline-flex flex-wrap items-center justify-center gap-2 rounded-full border border-white/25 bg-white/10 px-5 py-2 text-[11px] font-semibold uppercase tracking-[0.17em] text-white/90 backdrop-blur-sm"
          >
            <Link
              href="/"
              className="transition-colors hover:text-[#e8b88a]"
            >
              Home
            </Link>

            <span>/</span>

            <Link
              href="/blogs"
              className="transition-colors hover:text-[#e8b88a]"
            >
              Blogs
            </Link>

            {post.category && (
              <>
                <span>/</span>
                <span className="text-[#e8b88a]">
                  {post.category}
                </span>
              </>
            )}
          </nav>

          {post.category && (
            <div className="mt-9">
              <span className="inline-block rounded-full border border-[#e8b88a]/50 bg-[#e8b88a]/10 px-4 py-2 text-[11px] font-bold uppercase tracking-[0.2em] text-[#f6d6b6]">
                {post.category}
              </span>
            </div>
          )}

          <h1 className="mt-6 font-serif text-[37px] font-bold leading-[1.15] tracking-[-0.025em] md:text-[58px]">
            {post.title}
          </h1>

          {post.excerpt && (
            <p className="mx-auto mt-6 max-w-[720px] text-[16px] leading-[1.8] text-white/80 md:text-[19px]">
              {post.excerpt}
            </p>
          )}

          <div className="mt-8 flex flex-wrap items-center justify-center gap-x-5 gap-y-3 text-[12px] font-semibold uppercase tracking-[0.13em] text-white/75">
            <span>{formatDate(post.publishedAt)}</span>

            <span className="hidden h-1 w-1 rounded-full bg-[#e8b88a] sm:block" />

            <span>{post.readMinutes} min read</span>

            {headings.length > 0 && (
              <>
                <span className="hidden h-1 w-1 rounded-full bg-[#e8b88a] sm:block" />
                <span>{headings.length} sections</span>
              </>
            )}
          </div>
        </div>

        <svg
          className="absolute bottom-0 left-0 w-full"
          viewBox="0 0 1440 90"
          preserveAspectRatio="none"
          fill="#f7f5ef"
          aria-hidden="true"
        >
          <path d="M0,50 C240,100 480,0 720,40 C960,80 1200,20 1440,60 L1440,90 L0,90 Z" />
        </svg>
      </section>

      {/* FEATURED IMAGE */}
      <section className="relative z-10 px-4">
        {post.featuredImage && (
          <figure className="mx-auto -mt-28 max-w-[1100px] md:-mt-36">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={post.featuredImage.url}
              alt={post.featuredImage.altText}
              className="max-h-[590px] w-full rounded-[25px] object-cover shadow-[0_34px_70px_-34px_rgba(31,61,52,0.7)] md:rounded-[34px]"
            />

            {post.featuredImage.caption && (
              <figcaption className="mt-4 text-center text-[13px] text-[var(--muted)]">
                {post.featuredImage.caption}
              </figcaption>
            )}
          </figure>
        )}
      </section>

      {/* ARTICLE READING AREA */}
      <section className="px-4 pb-24 pt-12 md:pt-16">
        <div className="mx-auto grid max-w-[1190px] grid-cols-1 items-start gap-10 lg:grid-cols-[minmax(0,1fr)_310px] lg:gap-14">
          {/* MAIN ARTICLE */}
          <main className="min-w-0">
            {headings.length > 0 && (
              <TableOfContents headings={headings} />
            )}

            <article
              className={`rounded-[26px] border border-[var(--line)] bg-white p-6 shadow-[0_18px_55px_-38px_rgba(31,61,52,0.35)] md:rounded-[32px] md:p-10 lg:p-12 ${
                post.featuredImage ? "" : "mt-0"
              }`}
            >
              <div className="mb-9 flex items-center gap-3 border-b border-[var(--line)] pb-6">
                <span className="h-10 w-1 rounded-full bg-[#b9825a]" />

                <div>
                  <p className="font-serif text-[18px] font-bold text-[var(--forest)]">
                    The Journal
                  </p>

                  <p className="mt-0.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--muted)]">
                    OWN YOUR MIND
                  </p>
                </div>
              </div>

              {post.content ? (
                <div className="article-content">
                  {renderNodes(post.content.content, "c")}
                </div>
              ) : (
                <p className="text-[17px] leading-[1.95] text-[#405149] md:text-[18px]">
                  {post.excerpt}
                </p>
              )}

              {/* TAGS */}
              {post.tags.length > 0 && (
                <div className="mt-14 flex flex-wrap items-center gap-2.5 border-t border-[var(--line)] pt-8">
                  <span className="mr-2 text-[12px] font-bold uppercase tracking-[0.16em] text-[var(--muted)]">
                    Explore Topics
                  </span>

                  {post.tags.map((tag, index) => (
                    <span
                      key={`${tag}-${index}`}
                      className="rounded-full border border-[var(--line)] bg-[#f7f5ef] px-4 py-2 text-[12px] font-semibold text-[var(--sage-dark)] transition-colors hover:border-[#6f9a86]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}

              {/* BACK BUTTON */}
              <div className="mt-10 border-t border-[var(--line)] pt-8">
                <Link
                  href="/blogs"
                  className="inline-flex items-center gap-3 rounded-full border border-[var(--line)] bg-white px-6 py-3 text-[13px] font-bold text-[var(--forest)] shadow-sm transition-all hover:-translate-y-0.5 hover:border-[#6f9a86] hover:bg-[var(--soft)]"
                >
                  <span className="rotate-180">
                    <ArrowIcon />
                  </span>

                  Back to all blogs
                </Link>
              </div>
            </article>
          </main>

          {/* DESKTOP TABLE OF CONTENTS */}
          <div className="hidden lg:block">
            <TableOfContents headings={headings} />
          </div>
        </div>
      </section>

      {/* RELATED ARTICLES */}
      {related.length > 0 && (
        <section className="bg-[var(--soft)] py-20 md:py-24">
          <div className="mx-auto max-w-[1240px] px-4">
            <div className="mx-auto mb-12 max-w-[640px] text-center">
              <span className="inline-block rounded-full border border-[#6f9a86]/40 bg-white px-4 py-2 text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--sage-dark)]">
                Keep Reading
              </span>

              <h2 className="mt-5 font-serif text-[36px] font-bold leading-[1.15] text-[var(--forest)] md:text-[46px]">
                Continue Your Journey
              </h2>

              <p className="mt-4 text-[15px] leading-relaxed text-[var(--muted)]">
                Discover more ideas, perspectives and inspiration.
              </p>

              <div className="mx-auto mt-6 h-1 w-14 rounded-full bg-[var(--gold)]" />
            </div>

            <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((post) => (
                <RelatedCard
                  key={post.id}
                  post={post}
                />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}

/* ---------- PAGE ---------- */

export default function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <div
      style={THEME}
      className="min-h-screen bg-[var(--bg)] text-[var(--ink)]"
    >
      <SiteHeader active="blogs" />

      <Suspense fallback={<ArticleSkeleton />}>
        <ArticleContent params={params} />
      </Suspense>

      <SiteFooter />
    </div>
  );
}
