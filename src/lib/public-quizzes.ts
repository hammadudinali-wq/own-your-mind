import { adminDb } from "@/lib/firebase-admin";
import { cacheLife, cacheTag } from "next/cache";
import type { DocumentData } from "firebase-admin/firestore";

export type PublicQuizOption = {
  id: string;
  text: string;
  score: number;
};

export type PublicQuizQuestion = {
  id: string;
  prompt: string;
  options: PublicQuizOption[];
};

export type PublicQuizResult = {
  id: string;
  title: string;
  description: string;
  minScore: number;
  maxScore: number;
};

export type PublicQuiz = {
  id: string;
  title: string;
  slug: string;
  description: string;
  category: string;
  estimatedMinutes: number;
  questions: PublicQuizQuestion[];
  results: PublicQuizResult[];
};

function safeText(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function toPublicQuiz(id: string, data: DocumentData): PublicQuiz {
  const questions: PublicQuizQuestion[] = Array.isArray(data.questions)
    ? data.questions.map((question: DocumentData, index: number) => ({
        id: safeText(question?.id, 100) || `question-${index + 1}`,
        prompt: safeText(question?.prompt, 300),
        options: Array.isArray(question?.options)
          ? question.options.map((option: DocumentData, optionIndex: number) => ({
              id: safeText(option?.id, 100) || `option-${optionIndex + 1}`,
              text: safeText(option?.text, 160),
              score: Number.isSafeInteger(Number(option?.score))
                ? Number(option.score)
                : 0,
            }))
          : [],
      }))
    : [];

  const results: PublicQuizResult[] = Array.isArray(data.results)
    ? data.results.map((result: DocumentData, index: number) => ({
        id: safeText(result?.id, 100) || `result-${index + 1}`,
        title: safeText(result?.title, 100),
        description: safeText(result?.description, 500),
        minScore: Number(result?.minScore) || 0,
        maxScore: Number(result?.maxScore) || 0,
      }))
    : [];

  return {
    id,
    title: safeText(data.title, 120),
    slug: safeText(data.slug, 120),
    description: safeText(data.description, 500),
    category: safeText(data.category, 60),
    estimatedMinutes: Number(data.estimatedMinutes) || 3,
    questions,
    results,
  };
}

export async function getPublishedQuizzes(): Promise<PublicQuiz[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("public-quizzes");
  const snapshot = await adminDb
    .collection("quizzes")
    .where("status", "==", "published")
    .get();

  return snapshot.docs
    .map((doc) => toPublicQuiz(doc.id, doc.data()))
    .filter((quiz) => Boolean(quiz.title && quiz.slug))
    .sort((a, b) => a.title.localeCompare(b.title));
}

export async function getPublishedQuizBySlug(
  slug: string
): Promise<PublicQuiz | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag("public-quizzes");
  if (!slug || slug.includes("/")) return null;

  const snapshot = await adminDb
    .collection("quizzes")
    .where("slug", "==", slug)
    .where("status", "==", "published")
    .limit(1)
    .get();

  const doc = snapshot.docs[0];

  return doc ? toPublicQuiz(doc.id, doc.data()) : null;
}
