import { adminDb } from "@/lib/firebase-admin";
import { cacheLife, cacheTag } from "next/cache";
import type { DocumentData } from "firebase-admin/firestore";

export type PublicFreebie = {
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

function safeText(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function toPublicFreebie(id: string, data: DocumentData): PublicFreebie {
  return {
    id,
    title: safeText(data.title, 120),
    slug: safeText(data.slug, 120),
    description: safeText(data.description, 700),
    category: safeText(data.category, 60),
    coverImageUrl: safeText(data.coverImageUrl, 1000),
    fileUrl: safeText(data.fileUrl, 1000),
    fileName: safeText(data.fileName, 180),
    fileSize: Number(data.fileSize) || 0,
  };
}

export async function getPublishedFreebies(): Promise<PublicFreebie[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("public-freebies");
  const snapshot = await adminDb.collection("freebies")
    .where("status", "==", "published")
    .get();

  return snapshot.docs
    .map((doc) => toPublicFreebie(doc.id, doc.data()))
    .filter((item) => Boolean(item.title && item.slug && item.fileUrl))
    .sort((a, b) => a.title.localeCompare(b.title));
}
