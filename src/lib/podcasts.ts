import type { DocumentData } from "firebase-admin/firestore";
import { adminDb } from "@/lib/firebase-admin";
import { cacheLife, cacheTag } from "next/cache";

export type PodcastStatus = "draft" | "published";
export type PodcastAudioType = "upload" | "external";

export type Podcast = {
  id: string;
  title: string;
  slug: string;
  episodeNumber: number;
  description: string;
  category: string;
  status: PodcastStatus;
  coverImageUrl: string;
  audioType: PodcastAudioType;
  audioUrl: string;
  audioFileName: string;
  audioFileSize: number;
  releaseDate: string;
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

export function toPodcast(id: string, data: DocumentData): Podcast {
  return {
    id,
    title: safeText(data.title, 120),
    slug: safeText(data.slug, 140),
    episodeNumber: Number(data.episodeNumber) || 0,
    description: safeText(data.description, 3000),
    category: safeText(data.category, 80),
    status: data.status === "published" ? "published" : "draft",
    coverImageUrl: safeText(data.coverImageUrl, 1000),
    audioType: data.audioType === "external" ? "external" : "upload",
    audioUrl: safeText(data.audioUrl, 2000),
    audioFileName: safeText(data.audioFileName, 180),
    audioFileSize: Number(data.audioFileSize) || 0,
    releaseDate: safeText(data.releaseDate, 30),
    createdAt: timestamp(data, "createdAt"),
    updatedAt: timestamp(data, "updatedAt"),
  };
}

export async function getPublishedPodcasts(maximum = 50): Promise<Podcast[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("public-podcasts");
  const snapshot = await adminDb
    .collection("podcasts")
    .where("status", "==", "published")
    .get();

  return snapshot.docs
    .map((doc) => toPodcast(doc.id, doc.data()))
    .sort((a, b) => {
      const dateA = new Date(a.releaseDate).getTime() || a.createdAt;
      const dateB = new Date(b.releaseDate).getTime() || b.createdAt;
      return dateB - dateA;
    })
    .slice(0, maximum);
}

export async function getPublishedPodcastBySlug(
  slug: string
): Promise<Podcast | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag("public-podcasts");
  const snapshot = await adminDb
    .collection("podcasts")
    .where("slug", "==", slug)
    .where("status", "==", "published")
    .limit(1)
    .get();

  if (snapshot.empty) return null;

  const doc = snapshot.docs[0];
  return toPodcast(doc.id, doc.data());
}
