import { adminDb } from "@/lib/firebase-admin";
import { cacheLife, cacheTag } from "next/cache";

export type TipTapMark = { type: string; attrs?: Record<string, unknown> };
export type TipTapNode = {
  type?: string; attrs?: Record<string, unknown>; content?: TipTapNode[];
  text?: string; marks?: TipTapMark[];
};
export type PublicAuthor = {
  id?: string; name: string; email?: string; slug?: string; bio: string; image: string;
};
export type PublicPost = {
  author: PublicAuthor | null; authorId?: string; seoTitle?: string; metaDescription?: string; seoDescription?: string; id: string; title: string; slug: string;
  excerpt: string; customCss?: string; content: TipTapNode | null; category: string; categorySlug: string;
  featuredImage: { url: string; altText: string; caption: string } | null;
  tags: string[]; regions: string[]; publishedAt: string | null; readMinutes: number;
};
type PostDocument = Record<string, unknown> & { id: string };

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
function dateIso(value: unknown): string | null {
  const dateValue = value && typeof value === "object" && "toDate" in value
    ? (value as { toDate: () => Date }).toDate() : value;
  if (dateValue instanceof Date && !Number.isNaN(dateValue.getTime())) return dateValue.toISOString();
  if (typeof dateValue === "string" || typeof dateValue === "number") {
    const date = new Date(dateValue);
    return Number.isNaN(date.getTime()) ? null : date.toISOString();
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
    year: "numeric", month: "long", day: "numeric", timeZone: "UTC",
  }).format(date);
}
function toPublicPost(data: PostDocument): PublicPost {
  const content = asDoc(data.content);
  const rawImage = data.featuredImage as Record<string, unknown> | null;
  const imageUrl = rawImage && typeof rawImage.url === "string" ? rawImage.url : "";
  const featuredImage = imageUrl && /^https?:\/\//i.test(imageUrl)
    ? { url: imageUrl, altText: str(rawImage?.altText, 300), caption: str(rawImage?.caption, 500) } : null;
  const tags: string[] = Array.isArray(data.tags)
    ? data.tags.filter((tag): tag is string => typeof tag === "string") : [];
  const excerpt = str(data.excerpt, 500);
  const words = (content ? plainText(content) : excerpt).trim().split(/\s+/).filter(Boolean).length;
  const rawAuthor = data.author && typeof data.author === "object"
    ? data.author as Record<string, unknown> : null;
  const authorName = str(rawAuthor?.name, 100).trim();
  const authorBio = str(rawAuthor?.bio, 500).trim();
  const authorImageValue = str(rawAuthor?.image, 2000).trim();
  const author: PublicAuthor | null = authorName ? {
    id: str(rawAuthor?.id, 200).trim(), name: authorName,
    email: str(rawAuthor?.email, 200).trim(), slug: str(rawAuthor?.slug, 180).trim(),
    bio: authorBio, image: /^https?:\/\//i.test(authorImageValue) ? authorImageValue : "",
  } : null;
  return {
    authorId: str(data.authorId, 200).trim(),
    seoTitle: str(data.seoTitle, 180).trim(),
    seoDescription: str(data.seoDescription, 300).trim(),
    author, id: data.id,
    title: str(data.title, 180), slug: str(data.slug, 180), excerpt, content,
    customCss: str(data.customCss, 20000), category: str(data.category, 80), categorySlug: str(data.categorySlug, 100),
    featuredImage, tags, regions: Array.isArray(data.regions) ? data.regions.filter((region): region is string => typeof region === "string") : [], publishedAt: dateIso(data.publishedAt),
    readMinutes: Math.max(1, Math.round(words / 200)),
  };
}
function time(post: PublicPost): number {
  return post.publishedAt ? new Date(post.publishedAt).getTime() : 0;
}
export async function getPublishedPosts(): Promise<PublicPost[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("public-posts");
  const snapshot = await adminDb.collection("posts").where("status", "==", "published").get();
  return snapshot.docs.map((doc) => toPublicPost({ ...doc.data(), id: doc.id }))
    .sort((a, b) => time(b) - time(a));
}
export async function getPublishedPostBySlug(slug: string): Promise<PublicPost | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag("public-posts");
  if (!slug || slug.includes("/")) return null;
  const snapshot = await adminDb.collection("posts")
    .where("slug", "==", slug).where("status", "==", "published").limit(1).get();
  if (snapshot.empty) return null;
  const doc = snapshot.docs[0];
  return toPublicPost({ ...doc.data(), id: doc.id });
}
export async function getRelatedPosts(post: PublicPost, limit = 3): Promise<PublicPost[]> {
  const all = await getPublishedPosts();
  const others = all.filter((item) => item.id !== post.id);
  const same = others.filter((item) => post.categorySlug && item.categorySlug === post.categorySlug);
  const rest = others.filter((item) => !same.includes(item));
  return [...same, ...rest].slice(0, limit);
}
