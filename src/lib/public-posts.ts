import { adminDb } from "@/lib/firebase-admin";
import type { DocumentData } from "firebase-admin/firestore";

/* ---------- TYPES ---------- */
export type TipTapMark = { type: string; attrs?: Record<string, unknown> };

export type TipTapNode = {
  type?: string;
  attrs?: Record<string, unknown>;
  content?: TipTapNode[];
  text?: string;
  marks?: TipTapMark[];
};

export type PublicPost = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: TipTapNode | null;
  category: string;
  categorySlug: string;
  featuredImage: { url: string; altText: string; caption: string } | null;
  tags: string[];
  publishedAt: string | null;
  readMinutes: number;
};

/* ---------- HELPERS ---------- */
function str(value: unknown, max: number): string {
  return typeof value === "string" ? value.slice(0, max) : "";
}

function asDoc(value: unknown): TipTapNode | null {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    const node = value as TipTapNode;
    if (node.type === "doc") return node;
  }
  return null;
}

export function plainText(node: TipTapNode | null | undefined): string {
  if (!node) return "";
  if (typeof node.text === "string") return node.text;
  return (node.content ?? []).map(plainText).join(" ");
}

export function formatDate(iso: string | null): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  }).format(date);
}

function toPublicPost(id: string, data: DocumentData): PublicPost {
  const content = asDoc(data.content);

  const rawImage = data.featuredImage;
  const imageUrl = rawImage && typeof rawImage.url === "string" ? rawImage.url : "";
  const featuredImage =
    imageUrl && /^https?:\/\//i.test(imageUrl)
      ? {
          url: imageUrl,
          altText: str(rawImage.altText, 300),
          caption: str(rawImage.caption, 500),
        }
      : null;

  const tags: string[] = Array.isArray(data.tags)
    ? data.tags.filter((t: unknown): t is string => typeof t === "string")
    : [];

  const excerpt = str(data.excerpt, 500);
  const words = (content ? plainText(content) : excerpt).trim().split(/\s+/).filter(Boolean).length;

  return {
    id,
    title: str(data.title, 180),
    slug: str(data.slug, 180),
    excerpt,
    content,
    category: str(data.category, 80),
    categorySlug: str(data.categorySlug, 100),
    featuredImage,
    tags,
    publishedAt: data.publishedAt?.toDate?.()?.toISOString?.() ?? null,
    readMinutes: Math.max(1, Math.round(words / 200)),
  };
}

function time(post: PublicPost): number {
  return post.publishedAt ? new Date(post.publishedAt).getTime() : 0;
}

/* ---------- QUERIES ---------- */
export async function getPublishedPosts(): Promise<PublicPost[]> {
  const snapshot = await adminDb.collection("posts").where("status", "==", "published").get();

  return snapshot.docs.map((doc) => toPublicPost(doc.id, doc.data())).sort((a, b) => time(b) - time(a));
}

export async function getPublishedPostBySlug(slug: string): Promise<PublicPost | null> {
  if (!slug || slug.includes("/")) return null;

  const snapshot = await adminDb
    .collection("posts")
    .where("slug", "==", slug)
    .where("status", "==", "published")
    .limit(1)
    .get();

  const doc = snapshot.docs[0];
  return doc ? toPublicPost(doc.id, doc.data()) : null;
}

export async function getRelatedPosts(post: PublicPost, limit = 3): Promise<PublicPost[]> {
  const all = await getPublishedPosts();
  const others = all.filter((p) => p.id !== post.id);

  const same = others.filter((p) => post.categorySlug && p.categorySlug === post.categorySlug);
  const rest = others.filter((p) => !same.includes(p));

  return [...same, ...rest].slice(0, limit);
}