import { CANONICAL_BASE_URL } from "@/lib/site-url";
import ArticleTableOfContents from "@/components/site/ArticleTableOfContents";
import WebsiteHeading from "@/components/site/WebsiteHeading";
import AdSlot from "@/components/ads/AdSlot";
import KeyTakeawaysNewsletterCard from "@/components/site/KeyTakeawaysNewsletterCard";

import { Fragment, Suspense } from "react";
import type { Metadata } from "next";
import type { CSSProperties, ReactNode } from "react";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { connection } from "next/server";

import SiteHeader from "@/components/site/SiteHeader";

import {
  formatDate,
  getPublishedPostBySlug,
  getPublishedPosts,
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

function collectParagraphTexts(nodes: TipTapNode[] | undefined): string[] {
  return (nodes ?? []).flatMap((node) => {
    if (node.type === "paragraph") {
      const text = getNodeText(node).replace(/\s+/g, " ").trim();
      return text ? [text] : [];
    }

    return collectParagraphTexts(node.content);
  });
}

function buildKeyTakeaways(
  nodes: TipTapNode[] | undefined,
  excerpt: string
): string[] {
  const disclaimerPhrase =
    "this educational article is part of the own your mind therapy resources collection";

  const paragraphs = collectParagraphTexts(nodes)
    .filter((text) =>
      text.length >= 55 &&
      !text.toLowerCase().includes(disclaimerPhrase)
    );

  const results: string[] = [];

  for (const paragraph of paragraphs) {
    const sentence = paragraph.split(/(?<=[.!?])\s+/)[0]?.trim() || paragraph;
    const concise = sentence.length > 170
      ? `${sentence.slice(0, 167).replace(/\s+\S*$/, "")}…`
      : sentence;

    if (concise.length >= 25 && !results.includes(concise)) {
      results.push(concise);
    }

    if (results.length === 3) break;
  }

  return results;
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
              className="font-semibold text-[#468f93] transition-colors hover:text-[#37777b]"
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
  prefix: string,
  injectAds = true,
  keyTakeaways: string[] = []
): ReactNode[] {
  const content = nodes ?? [];
  const rendered = content.map((node, index) =>
    renderNode(node, `${prefix}-${index}`, keyTakeaways)
  );

  if (injectAds && content.length >= 5) {
    const midpoint = Math.floor(content.length / 2);

    rendered.splice(
      midpoint + 1,
      0,
      <div key="article-middle-ad" className="my-8">
        <AdSlot placement="article-middle" />
      </div>
    );
  }

  if (injectAds && content.length >= 3) {
    const inlinePosition = Math.max(1, Math.floor(content.length / 3));

    rendered.splice(
      inlinePosition,
      0,
      <div key="article-inline-ad" className="my-8">
        <AdSlot placement="article-inline" />
      </div>
    );
  }

  return rendered;
}

function renderNode(
  node: TipTapNode,
  key: string,
  keyTakeaways: string[] = []
): ReactNode {
  const nodeText = getNodeText(node).toLowerCase();

  if (
    node.type === "paragraph" &&
    nodeText.includes("this educational article is part of the own your mind therapy resources collection")
  ) {
    return (
      <KeyTakeawaysNewsletterCard
        key={key}
        takeaways={keyTakeaways}
      />
    );
  }

  const kids = renderNodes(node.content, key, false, keyTakeaways);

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
          className="mb-6 text-[18px] font-normal leading-[1.8] tracking-normal text-[#333333]"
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
            className="mb-5 mt-10 scroll-mt-28  pb-4 font-serif text-[25px] font-bold leading-[1.3] text-[var(--forest)] md:text-[28px]"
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
            className="mb-4 mt-8 scroll-mt-28 font-serif text-[21px] font-bold leading-[1.35] text-[var(--forest)] md:text-[23px]"
          >
            {kids}
          </h3>
        );
      }

      return (
        <h4
          key={key}
          id={headingId}
          className="mb-3 mt-6 scroll-mt-28 font-serif text-[21px] font-bold leading-snug text-[var(--forest)] md:text-[23px]"
        >
          {kids}
        </h4>
      );
    }

    case "bulletList":
      return (
        <ul
          key={key}
          className="mb-6 ml-6 list-disc space-y-3 text-[18px] font-normal leading-[1.8] text-[#333333] marker:text-[#b9825a]"
        >
          {kids}
        </ul>
      );

    case "orderedList":
      return (
        <ol
          key={key}
          className="mb-6 ml-6 list-decimal space-y-3 text-[18px] font-normal leading-[1.8] text-[#333333] marker:font-bold marker:text-[#b9825a]"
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

    case "table":
      return (
        <div
          key={key}
          className="editorial-table my-10 w-full min-w-0 max-w-full overflow-x-auto"
        >
          <table className="w-full min-w-0 max-w-full box-border table-fixed border-collapse text-left">
            <tbody>{kids}</tbody>
          </table>
        </div>
      );

    case "tableRow":
      return (
        <tr key={key}>
          {kids}
        </tr>
      );

    case "tableHeader":
      return (
        <th
          key={key}
          colSpan={Number(node.attrs?.colspan ?? 1)}
          rowSpan={Number(node.attrs?.rowspan ?? 1)}
          scope="col"
        >
          {kids}
        </th>
      );

    case "tableCell":
      return (
        <td
          key={key}
          colSpan={Number(node.attrs?.colspan ?? 1)}
          rowSpan={Number(node.attrs?.rowspan ?? 1)}
        >
          {kids}
        </td>
      );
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
            className="h-auto w-full rounded-[24px] object-contain"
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
        href={`/post/${post.slug}`}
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
              className="block w-full h-auto max-h-none object-contain rounded-xl"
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
          <Link href={`/post/${post.slug}`}>
            <span className="box-decoration-clone bg-gradient-to-r from-[#b9825a] to-[#b9825a] bg-[length:0%_2px] bg-left-bottom bg-no-repeat pb-1 transition-[background-size] duration-500 group-hover:bg-[length:100%_2px]">
              {post.title}
            </span>
          </Link>
        </h3>

        <Link
          href={`/post/${post.slug}`}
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


/* ---------- ARTICLE SEO METADATA ---------- */

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPublishedPostBySlug(slug);

  if (!post) {
    return {
      title: "Article not found",
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  const title = post.seoTitle?.trim() || post.title;
  const description = post.seoDescription?.trim() || post.excerpt;
  const canonical = `${CANONICAL_BASE_URL}/post/${encodeURIComponent(post.slug)}`;

  const image = post.featuredImage?.url;
  const imageAlt = post.featuredImage?.altText || post.title;

  return {
    title,
    description,
    alternates: {
      canonical,
    },
    openGraph: {
      type: "article",
      url: canonical,
      title,
      description,
      publishedTime: post.publishedAt || undefined,
      images: image ? [{ url: image, alt: imageAlt }] : undefined,
    },
    twitter: {
      card: image ? "summary_large_image" : "summary",
      title,
      description,
      images: image ? [image] : undefined,
    },
  };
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

  if (!post) {
    const posts = await getPublishedPosts();
    const wanted = slug.toLowerCase();

    function distance(a: string, b: string): number {
      let previous = Array.from({ length: b.length + 1 }, (_, i) => i);

      for (let i = 1; i <= a.length; i++) {
        const current = [i];

        for (let j = 1; j <= b.length; j++) {
          current[j] = Math.min(
            current[j - 1] + 1,
            previous[j] + 1,
            previous[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)
          );
        }

        previous = current;
      }

      return previous[b.length];
    }

    const ranked = posts
      .filter((item) => item.slug && item.slug.length >= 7)
      .map((item) => ({
        post: item,
        score: distance(wanted, item.slug.toLowerCase()),
      }))
      .sort((a, b) => a.score - b.score);

    const best = ranked[0];
    const second = ranked[1];
    const threshold = Math.min(2, Math.max(1, Math.floor(wanted.length * 0.1)));

    if (
      best &&
      best.score > 0 &&
      best.score <= threshold &&
      (!second || second.score > best.score)
    ) {
      permanentRedirect(`/post/${encodeURIComponent(best.post.slug)}`);
    }

    notFound();
  }

  const related = await getRelatedPosts(post, 3);

  const headings = collectHeadings(
    post.content?.content,
    "c"
  );

  const keyTakeaways = buildKeyTakeaways(
    post.content?.content,
    post.excerpt
  );

  const authorName = post.author?.name || "OWN YOUR MIND Editorial Team";
  const authorSlug =
    post.author?.slug?.trim() ||
    post.author?.id?.trim() ||
    authorName.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const authorHref = `/authors/${authorSlug}`;

  return (
    <>
      <main className="overflow-x-clip bg-[#f7f5ef] text-[#22312c]">

        {/* EDITORIAL HERO */}
        <section className="relative border-b border-[#dfe7e1]">
          <div className="pointer-events-none absolute -right-40 top-0 hidden h-[440px] w-[440px] rounded-full bg-[#eaf2ec] opacity-80 blur-3xl lg:block" />

          <div className="relative mx-auto max-w-[1240px] px-5 pb-3 pt-8 sm:px-8 md:pb-4 md:pt-12">
            <nav aria-label="Breadcrumb" className="mb-12 flex flex-wrap items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7a8981]">
              <Link href="/" className="transition hover:text-[#1f3d34]">Home</Link>
              <span className="text-[#F4B183]">/</span>
              <Link href="/blogs" className="transition hover:text-[#1f3d34]">Journal</Link>
              {post.category && (
                <>
                  <span className="text-[#F4B183]">/</span>
                  <span className="text-[#3f6b5a]">{post.category}</span>
                </>
              )}
            </nav>

            <div className="mx-auto max-w-[1040px]">
              <div className="mb-7 flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-2 rounded-full border border-[#d5e2d9] bg-white/80 px-4 py-2 text-[10px] font-bold uppercase tracking-[0.18em] text-[#3f6b5a]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#F4B183]" />
                  OWN YOUR MIND JOURNAL
                </span>
                {post.category && (
                  <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8a9990]">
                    {post.category}
                  </span>
                )}
              </div>

              {post.regions.length > 0 && (
                <div className="mb-6 flex flex-wrap gap-2" aria-label="Article regions">
                  {post.regions.map((region) => {
                    const regionSlug = region.toLowerCase().trim().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
                    return (
                      <Link key={region} href={`/regions/${encodeURIComponent(regionSlug)}`} className="rounded-full border border-[#d5e2d9] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#3f6b5a] transition hover:bg-[#eaf2ec]">
                        {region}
                      </Link>
                    );
                  })}
                </div>
              )}
              <h1 className="max-w-[1000px] font-serif text-[clamp(2.65rem,6.3vw,5.7rem)] font-medium leading-[1.04] tracking-[-0.055em] text-[#1f3d34]">
                {post.title}
              </h1>

              {post.excerpt && (
                <p className="mt-7 max-w-[760px] font-serif text-lg leading-[1.75] text-[#64756c] sm:text-xl md:text-[22px]">
                  {post.excerpt}
                </p>
              )}

              <div className="mt-10 flex flex-wrap items-center gap-x-7 gap-y-5 border-t border-[#d9e2dc] pt-7">
                <Link href={authorHref} className="group flex items-center gap-3.5">
                  {post.author?.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={post.author.image}
                      alt={authorName}
                      className="h-[50px] w-[50px] rounded-full object-cover ring-2 ring-white shadow-sm"
                    />
                  ) : (
                    <span className="flex h-[50px] w-[50px] items-center justify-center rounded-full bg-[#1f3d34] font-serif text-xl text-white">
                      {authorName.charAt(0).toUpperCase()}
                    </span>
                  )}
                  <span>
                    <span className="block text-[9px] font-bold uppercase tracking-[0.2em] text-[#8a9990]">Written by</span>
                    <span className="mt-1 block text-sm font-bold text-[#1f3d34] transition group-hover:text-[#6f9a86]">{authorName}</span>
                  </span>
                </Link>

                <span className="hidden h-9 w-px bg-[#d9e2dc] sm:block" />

                <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#697970]">
                  <span className="flex items-center gap-2">
                    <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4 text-[#b9825a]" aria-hidden="true">
                      <rect x="3" y="4.5" width="14" height="12" rx="2" stroke="currentColor" strokeWidth="1.4"/>
                      <path d="M6.5 2.8v3.4M13.5 2.8v3.4M3.5 8h13" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
                    </svg>
                    {formatDate(post.publishedAt)}
                  </span>
                  <span className="flex items-center gap-2">
                    <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4 text-[#b9825a]" aria-hidden="true">
                      <circle cx="10" cy="10" r="7" stroke="currentColor" strokeWidth="1.4"/>
                      <path d="M10 6v4.3l2.8 1.7" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
                    </svg>
                    {post.readMinutes} min read
                  </span>
                </div>
              </div>
            </div>

            {post.featuredImage && (
              <figure className="mx-auto mt-12 max-w-[1160px] md:mt-16">
                <div className="relative overflow-hidden rounded-[22px] border border-[#dce5df] bg-[#eaf2ec] shadow-[0_28px_70px_-38px_rgba(31,61,52,0.42)] md:rounded-[30px]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={post.featuredImage.url}
                    alt={post.featuredImage.altText || post.title}
                    className="block aspect-[16/9] max-h-[650px] w-full object-cover"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#142b23]/10 via-transparent to-transparent" />
                </div>
                {post.featuredImage.caption && (
                  <figcaption className="mt-4 text-center text-[11px] leading-6 text-[#819087]">
                    {post.featuredImage.caption}
                  </figcaption>
                )}
              </figure>
            )}

          </div>
        </section>

        <div className="mx-auto max-w-[1180px] px-5 pt-1 sm:px-8">
          <AdSlot placement="article-top" />
        </div>

        {/* ARTICLE READING EXPERIENCE */}
        <section className="mx-auto max-w-[1440px] px-5 pt-2 pb-10 sm:px-8 sm:pt-3 sm:pb-16 md:pt-4">
          <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[200px_minmax(0,740px)_200px] lg:justify-center lg:gap-10">

            {/* DESKTOP TABLE OF CONTENTS */}
            <ArticleTableOfContents headings={headings} />
            {/* MAIN ARTICLE */}
            <div className="min-w-0">

              <article className="article-content mx-auto w-full max-w-[740px]">
                {post.customCss?.trim() ? (
                  <style>{`@scope (.article-custom-scope) {
${post.customCss}
}`}</style>
                ) : null}
                {post.content ? (
                  <div className="article-custom-scope
                    [&>p]:mb-6 [&>p]:font-serif [&>p]:text-[18px] [&>p]:leading-[2] [&>p]:text-[#394840]
                    [&>h2]:mb-5 [&>h2]:mt-10 [&>h2]:pb-3 [&>h2]:font-serif [&>h2]:text-[30px] [&>h2]:font-semibold [&>h2]:leading-[1.2] [&>h2]:tracking-[-0.025em] [&>h2]:text-[#1f3d34] md:[&>h2]:text-[36px]
                    [&>h3]:mb-4 [&>h3]:mt-8 [&>h3]:font-serif [&>h3]:text-[24px] [&>h3]:font-semibold [&>h3]:leading-tight [&>h3]:text-[#3f6b5a]
                    [&>h4]:mb-3 [&>h4]:mt-6 [&>h4]:font-serif [&>h4]:text-xl [&>h4]:font-semibold [&>h4]:text-[#1f3d34]
                    [&>ul]:mb-6 [&>ul]:list-disc [&>ul]:space-y-3 [&>ul]:pl-7 [&>ul]:text-[17px] [&>ul]:leading-[1.9] [&>ul]:text-[#394840]
                    [&>ol]:mb-6 [&>ol]:list-decimal [&>ol]:space-y-3 [&>ol]:pl-7 [&>ol]:text-[17px] [&>ol]:leading-[1.9] [&>ol]:text-[#394840]
                    [&_li]:pl-1 [&_strong]:font-bold [&_strong]:text-[#1f3d34]
                    [&_blockquote]:my-10 [&_blockquote]:border-l-[3px] [&_blockquote]:border-[#F4B183] [&_blockquote]:bg-[#eaf2ec] [&_blockquote]:px-7 [&_blockquote]:py-6 [&_blockquote]:font-serif [&_blockquote]:text-xl [&_blockquote]:italic [&_blockquote]:leading-[1.8] [&_blockquote]:text-[#3f6b5a]
                    [&_a]:font-semibold [&_a]:text-[#468f93] [&_a:hover]:text-[#37777b]
                    [&_img]:my-10 [&_img]:h-auto [&_img]:max-w-full [&_img]:rounded-2xl

                  ">
                    {renderNodes(post.content.content, "c", true, keyTakeaways)}
                  </div>
                ) : (
                  <p className="font-serif text-lg leading-[2] text-[#394840]">{post.excerpt}</p>
                )}
              </article>

              {/* ARTICLE TAGS */}
              {post.tags.length > 0 && (
                <div className="mt-14 border-t border-[#dfe7e1] pt-8">
                  <p className="mb-4 text-[9px] font-bold uppercase tracking-[0.2em] text-[#89978f]">
                    Explore related topics
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {post.tags.map((tag, index) => (
                      <span
                        key={`${tag}-${index}`}
                        className="rounded-full border border-[#d9e3dc] bg-white px-4 py-2 text-[11px] font-semibold text-[#3f6b5a] transition hover:border-[#6f9a86]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="mt-10">
                <AdSlot placement="article-bottom" />
              </div>
            </div>

            {/* RIGHT SIDEBAR */}
            <aside className="sticky top-24 hidden h-fit min-w-0 self-start pr-2 lg:block">
              <div>
                <AdSlot placement="sidebar" />
              </div>
            </aside>
          </div>
        </section>
      </main>

      {/* RELATED STORIES */}
      {related.length > 0 && (
        <section className="border-t border-[#dfe7e1] bg-white py-16 md:py-24">
          <div className="mx-auto max-w-[1180px] px-5 sm:px-8">
            <div className="mb-11 flex flex-col justify-between gap-5 md:flex-row md:items-end">
              <div className="max-w-[650px]">
                <p className="mb-4 text-[9px] font-bold uppercase tracking-[0.22em] text-[#b9825a]">
                  Keep exploring
                </p>
                <WebsiteHeading
                  id="blogs-continue"
                  fallback="A few more thoughtful reads"
                  as="h2"
                  className="font-serif text-[34px] font-semibold leading-tight tracking-[-0.035em] text-[#1f3d34] md:text-[46px]"
                />
                <p className="mt-4 max-w-[540px] text-sm leading-7 text-[#6b7a72]">
                  Continue exploring ideas, perspectives and practical insights from OWN YOUR MIND.
                </p>
              </div>
              <Link
                href="/blogs"
                className="inline-flex w-fit items-center gap-3 border-b border-[#F4B183] pb-2 text-[10px] font-bold uppercase tracking-[0.16em] text-[#3f6b5a] transition hover:text-[#b9825a]"
              >
                View all articles <ArrowIcon />
              </Link>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((relatedPost) => (
                <RelatedCard key={relatedPost.id} post={relatedPost} />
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

      <div aria-hidden="true" className="pointer-events-none fixed -right-32 -top-28 z-0 hidden h-[420px] w-[420px] rounded-full bg-[#dce9df]/70 blur-[100px] lg:block" />
      <div aria-hidden="true" className="pointer-events-none fixed -left-32 bottom-0 z-0 hidden h-[300px] w-[300px] rounded-full bg-[#f0dfce]/60 blur-[100px] lg:block" />

      <Suspense fallback={<ArticleSkeleton />}>
        <ArticleContent params={params} />
      </Suspense>

    </div>
  );
}
