import { NextRequest, NextResponse } from "next/server";
import { FieldValue, type DocumentData } from "firebase-admin/firestore";
import { adminDb } from "@/lib/firebase-admin";
import { requireAdminSession } from "@/lib/admin-session";

const COLLECTION = "quizzes";

type QuizStatus = "draft" | "published";

type QuizOption = {
  id: string;
  text: string;
  score: number;
};

type QuizQuestion = {
  id: string;
  prompt: string;
  options: QuizOption[];
};

type QuizResult = {
  id: string;
  title: string;
  description: string;
  minScore: number;
  maxScore: number;
};

type QuizInput = {
  title: string;
  slug: string;
  description: string;
  category: string;
  status: QuizStatus;
  estimatedMinutes: number;
  questions: QuizQuestion[];
  results: QuizResult[];
};

type ParseResult =
  | { ok: true; value: QuizInput }
  | { ok: false; error: string };

function text(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function unauthorized() {
  return NextResponse.json(
    { error: "Unauthorized access." },
    { status: 401 }
  );
}

function fail(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

async function readJson(
  request: NextRequest
): Promise<Record<string, unknown> | null> {
  if (!request.headers.get("content-type")?.includes("application/json")) {
    return null;
  }

  try {
    const data: unknown = await request.json();

    if (data && typeof data === "object" && !Array.isArray(data)) {
      return data as Record<string, unknown>;
    }

    return null;
  } catch {
    return null;
  }
}

function parseInput(body: Record<string, unknown>): ParseResult {
  const title = text(body.title, 120);

  if (title.length < 3) {
    return { ok: false, error: "Quiz title must be at least 3 characters." };
  }

  const slug = slugify(text(body.slug, 120) || title);

  if (!slug) {
    return { ok: false, error: "Please enter a valid quiz slug." };
  }

  const description = text(body.description, 500);

  if (description.length < 10) {
    return {
      ok: false,
      error: "Quiz description must be at least 10 characters.",
    };
  }

  const category = text(body.category, 60);

  if (!category) {
    return { ok: false, error: "Quiz category is required." };
  }

  if (!Array.isArray(body.questions) || body.questions.length < 1) {
    return { ok: false, error: "Add at least one quiz question." };
  }

  if (body.questions.length > 30) {
    return { ok: false, error: "A quiz cannot have more than 30 questions." };
  }

  const questions: QuizQuestion[] = [];

  for (let index = 0; index < body.questions.length; index++) {
    const raw = body.questions[index];

    if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
      return { ok: false, error: `Question ${index + 1} is invalid.` };
    }

    const question = raw as Record<string, unknown>;
    const prompt = text(question.prompt, 300);

    if (!prompt) {
      return {
        ok: false,
        error: `Please enter question ${index + 1}.`,
      };
    }

    if (!Array.isArray(question.options) || question.options.length < 2) {
      return {
        ok: false,
        error: `Question ${index + 1} needs at least 2 options.`,
      };
    }

    if (question.options.length > 6) {
      return {
        ok: false,
        error: `Question ${index + 1} cannot have more than 6 options.`,
      };
    }

    const options: QuizOption[] = [];

    for (let optionIndex = 0; optionIndex < question.options.length; optionIndex++) {
      const rawOption = question.options[optionIndex];

      if (!rawOption || typeof rawOption !== "object" || Array.isArray(rawOption)) {
        return {
          ok: false,
          error: `An option in question ${index + 1} is invalid.`,
        };
      }

      const option = rawOption as Record<string, unknown>;
      const optionText = text(option.text, 160);

      if (!optionText) {
        return {
          ok: false,
          error: `Please complete all options in question ${index + 1}.`,
        };
      }

      const score = Number(option.score);

      if (!Number.isSafeInteger(score) || score < 0 || score > 100) {
        return {
          ok: false,
          error: `Option scores must be whole numbers between 0 and 100.`,
        };
      }

      options.push({
        id: text(option.id, 100) || `option-${optionIndex + 1}`,
        text: optionText,
        score,
      });
    }

    questions.push({
      id: text(question.id, 100) || `question-${index + 1}`,
      prompt,
      options,
    });
  }

  if (!Array.isArray(body.results) || body.results.length < 2) {
    return {
      ok: false,
      error: "Add at least 2 possible quiz results.",
    };
  }

  if (body.results.length > 8) {
    return {
      ok: false,
      error: "A quiz cannot have more than 8 results.",
    };
  }

  const results: QuizResult[] = [];

  for (let index = 0; index < body.results.length; index++) {
    const raw = body.results[index];

    if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
      return { ok: false, error: `Result ${index + 1} is invalid.` };
    }

    const result = raw as Record<string, unknown>;
    const resultTitle = text(result.title, 100);
    const resultDescription = text(result.description, 500);
    const minScore = Number(result.minScore);
    const maxScore = Number(result.maxScore);

    if (!resultTitle || !resultDescription) {
      return {
        ok: false,
        error: `Complete the title and description for result ${index + 1}.`,
      };
    }

    if (
      !Number.isSafeInteger(minScore) ||
      !Number.isSafeInteger(maxScore) ||
      minScore < 0 ||
      maxScore < minScore ||
      maxScore > 10000
    ) {
      return {
        ok: false,
        error: `The score range for result ${index + 1} is invalid.`,
      };
    }

    results.push({
      id: text(result.id, 100) || `result-${index + 1}`,
      title: resultTitle,
      description: resultDescription,
      minScore,
      maxScore,
    });
  }

  const estimatedMinutes = Number(body.estimatedMinutes ?? 3);

  if (
    !Number.isSafeInteger(estimatedMinutes) ||
    estimatedMinutes < 1 ||
    estimatedMinutes > 60
  ) {
    return {
      ok: false,
      error: "Estimated time must be between 1 and 60 minutes.",
    };
  }

  return {
    ok: true,
    value: {
      title,
      slug,
      description,
      category,
      status: body.status === "published" ? "published" : "draft",
      estimatedMinutes,
      questions,
      results,
    },
  };
}

function timestamp(data: DocumentData, field: string): number {
  const value = data[field];

  return value && typeof value.toMillis === "function"
    ? value.toMillis()
    : 0;
}

function toQuiz(id: string, data: DocumentData) {
  return {
    id,
    title: text(data.title, 120),
    slug: text(data.slug, 120),
    description: text(data.description, 500),
    category: text(data.category, 60),
    status: data.status === "published" ? "published" : "draft",
    estimatedMinutes: Number(data.estimatedMinutes) || 3,
    questions: Array.isArray(data.questions) ? data.questions : [],
    results: Array.isArray(data.results) ? data.results : [],
    createdAt: timestamp(data, "createdAt"),
    updatedAt: timestamp(data, "updatedAt"),
  };
}

async function slugTaken(slug: string, exceptId?: string) {
  const snapshot = await adminDb
    .collection(COLLECTION)
    .where("slug", "==", slug)
    .limit(2)
    .get();

  return snapshot.docs.some((doc) => doc.id !== exceptId);
}

/* GET: List all quizzes for admin */
export async function GET() {
  const admin = await requireAdminSession();

  if (!admin) return unauthorized();

  try {
    const snapshot = await adminDb.collection(COLLECTION).get();

    const quizzes = snapshot.docs
      .map((doc) => toQuiz(doc.id, doc.data()))
      .sort((a, b) => b.updatedAt - a.updatedAt);

    return NextResponse.json({ success: true, quizzes });
  } catch (error) {
    console.error("GET quizzes failed:", error);
    return fail("Could not load quizzes.", 500);
  }
}

/* POST: Create a quiz */
export async function POST(request: NextRequest) {
  const admin = await requireAdminSession();

  if (!admin) return unauthorized();

  const body = await readJson(request);

  if (!body) return fail("Invalid request.", 415);

  const parsed = parseInput(body);

  if (!parsed.ok) return fail(parsed.error);

  try {
    if (await slugTaken(parsed.value.slug)) {
      return fail("This quiz slug is already in use.", 409);
    }

    const ref = await adminDb.collection(COLLECTION).add({
      ...parsed.value,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    });

    return NextResponse.json(
      {
        success: true,
        quiz: {
          id: ref.id,
          ...parsed.value,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST quiz failed:", error);
    return fail("Could not create the quiz.", 500);
  }
}

/* PATCH: Update an existing quiz */
export async function PATCH(request: NextRequest) {
  const admin = await requireAdminSession();

  if (!admin) return unauthorized();

  const body = await readJson(request);

  if (!body) return fail("Invalid request.", 415);

  const id = text(body.id, 200);

  if (!id || id.includes("/")) {
    return fail("Quiz id is required.");
  }

  const parsed = parseInput(body);

  if (!parsed.ok) return fail(parsed.error);

  try {
    const ref = adminDb.collection(COLLECTION).doc(id);
    const snapshot = await ref.get();

    if (!snapshot.exists) {
      return fail("Quiz not found.", 404);
    }

    if (await slugTaken(parsed.value.slug, id)) {
      return fail("This quiz slug is already in use.", 409);
    }

    await ref.update({
      ...parsed.value,
      updatedAt: FieldValue.serverTimestamp(),
    });

    return NextResponse.json({
      success: true,
      quiz: {
        id,
        ...parsed.value,
      },
    });
  } catch (error) {
    console.error("PATCH quiz failed:", error);
    return fail("Could not update the quiz.", 500);
  }
}

/* DELETE: Delete a quiz */
export async function DELETE(request: NextRequest) {
  const admin = await requireAdminSession();

  if (!admin) return unauthorized();

  const id = text(request.nextUrl.searchParams.get("id"), 200);

  if (!id || id.includes("/")) {
    return fail("Quiz id is required.");
  }

  try {
    const ref = adminDb.collection(COLLECTION).doc(id);
    const snapshot = await ref.get();

    if (!snapshot.exists) {
      return fail("Quiz not found.", 404);
    }

    await ref.delete();

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE quiz failed:", error);
    return fail("Could not delete the quiz.", 500);
  }
}
