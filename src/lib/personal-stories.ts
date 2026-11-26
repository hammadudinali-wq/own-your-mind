import { adminDb } from "@/lib/firebase-admin";

export type PersonalStoryStatus = "pending" | "approved" | "rejected";

export type PersonalStory = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  authorName: string;
  authorDisplayName: string;
  isAnonymous: boolean;
  status: PersonalStoryStatus;
  createdAt: string | null;
  updatedAt: string | null;
  publishedAt: string | null;
};

function toIsoDate(value: unknown): string | null {
  if (!value) return null;

  if (
    typeof value === "object" &&
    value !== null &&
    "toDate" in value &&
    typeof value.toDate === "function"
  ) {
    return value.toDate().toISOString();
  }

  if (value instanceof Date) {
    return value.toISOString();
  }

  return null;
}

function mapStory(
  id: string,
  data: FirebaseFirestore.DocumentData
): PersonalStory {
  const authorName =
    typeof data.authorName === "string" ? data.authorName : "Anonymous";

  const isAnonymous = data.isAnonymous === true;

  return {
    id,
    title: typeof data.title === "string" ? data.title : "",
    slug: typeof data.slug === "string" ? data.slug : "",
    excerpt: typeof data.excerpt === "string" ? data.excerpt : "",
    content: typeof data.content === "string" ? data.content : "",
    authorName,
    authorDisplayName: isAnonymous ? "Anonymous" : authorName,
    isAnonymous,
    status:
      data.status === "approved" || data.status === "rejected"
        ? data.status
        : "pending",
    createdAt: toIsoDate(data.createdAt),
    updatedAt: toIsoDate(data.updatedAt),
    publishedAt: toIsoDate(data.publishedAt),
  };
}

export async function getPublishedPersonalStories(
  maximum = 30
): Promise<PersonalStory[]> {
  const snapshot = await adminDb
    .collection("personalStories")
    .where("status", "==", "approved")
    .get();

  return snapshot.docs
    .map((document) => mapStory(document.id, document.data()))
    .sort((a, b) => {
      const dateA = a.publishedAt ?? a.createdAt ?? "";
      const dateB = b.publishedAt ?? b.createdAt ?? "";
      return dateB.localeCompare(dateA);
    })
    .slice(0, maximum);
}

export async function getPublishedPersonalStoryBySlug(
  slug: string
): Promise<PersonalStory | null> {
  const snapshot = await adminDb
    .collection("personalStories")
    .where("slug", "==", slug)
    .where("status", "==", "approved")
    .limit(1)
    .get();

  if (snapshot.empty) return null;

  const document = snapshot.docs[0];

  return mapStory(document.id, document.data());
}
