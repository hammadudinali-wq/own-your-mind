
import type { DocumentData } from "firebase-admin/firestore";
import { adminDb } from "@/lib/firebase-admin";
import { cacheLife, cacheTag } from "next/cache";

export type WebinarStatus = "draft" | "published";
export type WebinarPlatform = "youtube" | "zoom" | "recording" | "other";

export type Webinar = {
  id: string;
  title: string;
  slug: string;
  description: string;
  speaker: string;
  category: string;
  status: WebinarStatus;
  coverImageUrl: string;
  platform: WebinarPlatform;
  eventUrl: string;
  webinarDate: string;
  createdAt: number;
  updatedAt: number;
};

function safeText(value: unknown, max = 2000): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function timestamp(data: DocumentData, field: string): number {
  const value = data[field];

  if (value && typeof value.toMillis === "function") {
    return value.toMillis();
  }

  return typeof value === "number" ? value : 0;
}

export function toWebinar(id: string, data: DocumentData): Webinar {
  const allowedPlatforms: WebinarPlatform[] = [
    "youtube",
    "zoom",
    "recording",
    "other",
  ];

  const platform = allowedPlatforms.includes(data.platform)
    ? (data.platform as WebinarPlatform)
    : "other";

  return {
    id,
    title: safeText(data.title, 120),
    slug: safeText(data.slug, 140),
    description: safeText(data.description, 3000),
    speaker: safeText(data.speaker, 120),
    category: safeText(data.category, 80),
    status: data.status === "published" ? "published" : "draft",
    coverImageUrl: safeText(data.coverImageUrl, 1000),
    platform,
    eventUrl: safeText(data.eventUrl, 2000),
    webinarDate: safeText(data.webinarDate, 30),
    createdAt: timestamp(data, "createdAt"),
    updatedAt: timestamp(data, "updatedAt"),
  };
}

export async function getPublishedWebinars(
  maximum = 50
): Promise<Webinar[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("public-webinars");
  const snapshot = await adminDb
    .collection("webinars")
    .where("status", "==", "published")
    .get();

  return snapshot.docs
    .map((doc) => toWebinar(doc.id, doc.data()))
    .sort((a, b) => {
      const dateA = new Date(a.webinarDate).getTime() || a.createdAt;
      const dateB = new Date(b.webinarDate).getTime() || b.createdAt;
      return dateB - dateA;
    })
    .slice(0, maximum);
}

export async function getPublishedWebinarBySlug(
  slug: string
): Promise<Webinar | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag("public-webinars");
  const snapshot = await adminDb
    .collection("webinars")
    .where("slug", "==", slug)
    .where("status", "==", "published")
    .limit(1)
    .get();

  if (snapshot.empty) return null;

  const doc = snapshot.docs[0];
  return toWebinar(doc.id, doc.data());
}
