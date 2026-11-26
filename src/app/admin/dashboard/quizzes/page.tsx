
"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { ChangeEvent, FormEvent, ReactNode } from "react";

/* ---------------- TYPES ---------------- */

type Status = "draft" | "published";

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

type Quiz = {
  id: string;
  title: string;
  slug: string;
  description: string;
  category: string;
  status: Status;
  estimatedMinutes: number;
  questions: QuizQuestion[];
  results: QuizResult[];
  createdAt?: number;
  updatedAt?: number;
};

type QuizForm = Omit<Quiz, "id" | "createdAt" | "updatedAt">;

type Toast = {
  type: "success" | "error";
  message: string;
} | null;

type Modal =
  | { mode: "create" }
  | { mode: "edit"; id: string }
  | null;

type ApiResponse<T> = T & {
  error?: string;
  message?: string;
};

/* ---------------- CONFIG ---------------- */

const API = "/api/admin/quizzes";

const inputClass =
  "w-full rounded-2xl border border-[#dce5dc] bg-white px-4 py-3 text-[14px] text-[#22312c] outline-none transition placeholder:text-[#a0aaa3] focus:border-[#6f9a86] focus:ring-4 focus:ring-[#6f9a86]/15";

const labelClass =
  "mb-2 block text-[13px] font-bold text-[#344b40]";

const emptyForm: QuizForm = {
  title: "",
  slug: "",
  description: "",
  category: "",
  status: "draft",
  estimatedMinutes: 3,
  questions: [
    {
      id: "question-1",
      prompt: "",
      options: [
        { id: "option-1", text: "", score: 0 },
        { id: "option-2", text: "", score: 1 },
      ],
    },
  ],
  results: [
    {
      id: "result-1",
      title: "",
      description: "",
      minScore: 0,
      maxScore: 2,
    },
    {
      id: "result-2",
      title: "",
      description: "",
      minScore: 3,
      maxScore: 100,
    },
  ],
};

/* ---------------- HELPERS ---------------- */

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function makeId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

async function request<T>(
  url: string,
  init?: RequestInit
): Promise<T> {
  const response = await fetch(url, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...init?.headers,
    },
    cache: "no-store",
  });

  let data: ApiResponse<T> | null = null;

  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    throw new Error(
      data?.error ||
        data?.message ||
        "Something went wrong. Please try again."
    );
  }

  if (!data) {
    throw new Error("Invalid server response.");
  }

  return data as T;
}

function normalizeQuiz(value: unknown): QuizForm {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new Error("The JSON file must contain a quiz object.");
  }

  const raw = value as Record<string, unknown>;

  if (!Array.isArray(raw.questions) || !Array.isArray(raw.results)) {
    throw new Error("The JSON must contain questions and results arrays.");
  }

  const questions = raw.questions.map((item, index) => {
    if (!item || typeof item !== "object" || Array.isArray(item)) {
      throw new Error(`Question ${index + 1} is invalid.`);
    }

    const question = item as Record<string, unknown>;

    if (!Array.isArray(question.options)) {
      throw new Error(`Question ${index + 1} needs an options array.`);
    }

    return {
      id: String(question.id || makeId("question")),
      prompt: String(question.prompt || ""),
      options: question.options.map((option, optionIndex) => {
        if (
          !option ||
          typeof option !== "object" ||
          Array.isArray(option)
        ) {
          throw new Error(
            `Option ${optionIndex + 1} in question ${index + 1} is invalid.`
          );
        }

        const item = option as Record<string, unknown>;

        return {
          id: String(item.id || makeId("option")),
          text: String(item.text || ""),
          score: Number(item.score ?? 0),
        };
      }),
    };
  });

  const results = raw.results.map((item, index) => {
    if (!item || typeof item !== "object" || Array.isArray(item)) {
      throw new Error(`Result ${index + 1} is invalid.`);
    }

    const result = item as Record<string, unknown>;

    return {
      id: String(result.id || makeId("result")),
      title: String(result.title || ""),
      description: String(result.description || ""),
      minScore: Number(result.minScore ?? 0),
      maxScore: Number(result.maxScore ?? 0),
    };
  });

  return {
    title: String(raw.title || ""),
    slug: String(raw.slug || ""),
    description: String(raw.description || ""),
    category: String(raw.category || ""),
    status: raw.status === "published" ? "published" : "draft",
    estimatedMinutes: Number(raw.estimatedMinutes ?? 3),
    questions,
    results,
  };
}

function validateQuiz(form: QuizForm) {
  if (form.title.trim().length < 3) {
    return "Quiz title must contain at least 3 characters.";
  }

  if (form.description.trim().length < 10) {
    return "Description must contain at least 10 characters.";
  }

  if (!form.category.trim()) {
    return "Please enter a quiz category.";
  }

  if (!slugify(form.slug || form.title)) {
    return "Please enter a valid quiz slug.";
  }

  if (form.questions.length < 1) {
    return "Add at least one question.";
  }

  if (form.questions.length > 30) {
    return "A quiz can have a maximum of 30 questions.";
  }

  for (let i = 0; i < form.questions.length; i++) {
    const question = form.questions[i];

    if (!question.prompt.trim()) {
      return `Please complete question ${i + 1}.`;
    }

    if (question.options.length < 2 || question.options.length > 6) {
      return `Question ${i + 1} must have between 2 and 6 options.`;
    }

    for (const option of question.options) {
      if (!option.text.trim()) {
        return `Complete all options in question ${i + 1}.`;
      }

      if (
        !Number.isSafeInteger(option.score) ||
        option.score < 0 ||
        option.score > 100
      ) {
        return "Option scores must be whole numbers from 0 to 100.";
      }
    }
  }

  if (form.results.length < 2 || form.results.length > 8) {
    return "Add between 2 and 8 possible results.";
  }

  for (let i = 0; i < form.results.length; i++) {
    const result = form.results[i];

    if (!result.title.trim() || !result.description.trim()) {
      return `Complete the title and description for result ${i + 1}.`;
    }

    if (
      !Number.isSafeInteger(result.minScore) ||
      !Number.isSafeInteger(result.maxScore) ||
      result.minScore < 0 ||
      result.maxScore < result.minScore ||
      result.maxScore > 10000
    ) {
      return `The score range for result ${i + 1} is invalid.`;
    }
  }

  if (
    !Number.isSafeInteger(form.estimatedMinutes) ||
    form.estimatedMinutes < 1 ||
    form.estimatedMinutes > 60
  ) {
    return "Estimated time must be between 1 and 60 minutes.";
  }

  return "";
}

/* ---------------- ICONS ---------------- */

function Svg({
  children,
  size = 20,
}: {
  children: ReactNode;
  size?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

const PlusIcon = () => (
  <Svg>
    <path d="M12 5v14M5 12h14" />
  </Svg>
);

const SearchIcon = () => (
  <Svg size={18}>
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-4-4" />
  </Svg>
);

const EditIcon = () => (
  <Svg size={16}>
    <path d="M12 20h9" />
    <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
  </Svg>
);

const TrashIcon = () => (
  <Svg size={16}>
    <path d="M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6m4 4v6m6-6v6" />
  </Svg>
);

const FileIcon = () => (
  <Svg size={19}>
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
    <path d="M14 2v6h6M8 13h8m-8 4h8" />
  </Svg>
);

const ClockIcon = () => (
  <Svg size={18}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 2" />
  </Svg>
);

const QuestionIcon = () => (
  <Svg size={18}>
    <circle cx="12" cy="12" r="9" />
    <path d="M9.6 9a2.5 2.5 0 1 1 4.4 1.6c-1 1.1-2 1.2-2 3" />
    <path d="M12 17h.01" />
  </Svg>
);

const CloseIcon = () => (
  <Svg size={19}>
    <path d="m18 6-12 12M6 6l12 12" />
  </Svg>
);

/* ---------------- SMALL COMPONENTS ---------------- */

function SectionTitle({
  number,
  title,
  description,
}: {
  number: string;
  title: string;
  description: string;
}) {
  return (
    <div className="mb-5 flex items-start gap-3">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#e7f0e8] text-sm font-bold text-[#3f6b5a]">
        {number}
      </span>
      <div>
        <h3 className="font-serif text-[20px] font-bold text-[#1f3d34]">
          {title}
        </h3>
        <p className="mt-1 text-[13px] leading-relaxed text-[#829087]">
          {description}
        </p>
      </div>
    </div>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label className={labelClass}>{label}</label>
      {children}
    </div>
  );
}

/* ---------------- PAGE ---------------- */

export default function QuizzesPage() {
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | Status>("all");

  const [modal, setModal] = useState<Modal>(null);
  const [form, setForm] = useState<QuizForm>(emptyForm);
  const [slugTouched, setSlugTouched] = useState(false);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<Quiz | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [toast, setToast] = useState<Toast>(null);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const [refreshKey, setRefreshKey] = useState(0);

  /* Load quizzes */

  useEffect(() => {
    let alive = true;

    async function load() {
      try {
        const data = await request<{ quizzes?: Quiz[] }>(API);

        if (!alive) return;

        setQuizzes(data.quizzes ?? []);
        setLoadError("");
      } catch (error) {
        if (!alive) return;

        setLoadError(
          error instanceof Error ? error.message : "Could not load quizzes."
        );
      } finally {
        if (alive) setLoading(false);
      }
    }

    void load();

    return () => {
      alive = false;
    };
  }, [refreshKey]);

  /* Toast */

  useEffect(() => {
    if (!toast) return;

    const timer = setTimeout(() => setToast(null), 3500);

    return () => clearTimeout(timer);
  }, [toast]);

  /* Search and filters */

  const filtered = useMemo(() => {
    const search = query.trim().toLowerCase();

    return quizzes.filter((quiz) => {
      const matchesStatus = filter === "all" || quiz.status === filter;

      const matchesSearch =
        !search ||
        quiz.title.toLowerCase().includes(search) ||
        quiz.category.toLowerCase().includes(search) ||
        quiz.slug.toLowerCase().includes(search);

      return matchesStatus && matchesSearch;
    });
  }, [quizzes, query, filter]);

  const publishedCount = quizzes.filter(
    (quiz) => quiz.status === "published"
  ).length;

  const draftCount = quizzes.filter(
    (quiz) => quiz.status === "draft"
  ).length;

  /* Form helpers */

  function reload() {
    setLoading(true);
    setLoadError("");
    setRefreshKey((value) => value + 1);
  }

  function openCreate() {
    setForm(emptyForm);
    setSlugTouched(false);
    setFormError("");
    setModal({ mode: "create" });
  }

  function openEdit(quiz: Quiz) {
    setForm({
      title: quiz.title,
      slug: quiz.slug,
      description: quiz.description,
      category: quiz.category,
      status: quiz.status,
      estimatedMinutes: quiz.estimatedMinutes,
      questions: quiz.questions.map((question) => ({
        ...question,
        options: question.options.map((option) => ({ ...option })),
      })),
      results: quiz.results.map((result) => ({ ...result })),
    });

    setSlugTouched(true);
    setFormError("");
    setModal({ mode: "edit", id: quiz.id });
  }

  function closeModal() {
    if (saving) return;
    setModal(null);
  }

  function updateForm<K extends keyof QuizForm>(
    key: K,
    value: QuizForm[K]
  ) {
    setForm((previous) => ({ ...previous, [key]: value }));
  }

  function updateQuestion(
    questionIndex: number,
    updates: Partial<QuizQuestion>
  ) {
    setForm((previous) => ({
      ...previous,
      questions: previous.questions.map((question, index) =>
        index === questionIndex ? { ...question, ...updates } : question
      ),
    }));
  }

  function updateOption(
    questionIndex: number,
    optionIndex: number,
    updates: Partial<QuizOption>
  ) {
    setForm((previous) => ({
      ...previous,
      questions: previous.questions.map((question, qIndex) =>
        qIndex !== questionIndex
          ? question
          : {
              ...question,
              options: question.options.map((option, oIndex) =>
                oIndex === optionIndex
                  ? { ...option, ...updates }
                  : option
              ),
            }
      ),
    }));
  }

  function addQuestion() {
    if (form.questions.length >= 30) {
      setFormError("A quiz can have a maximum of 30 questions.");
      return;
    }

    updateForm("questions", [
      ...form.questions,
      {
        id: makeId("question"),
        prompt: "",
        options: [
          { id: makeId("option"), text: "", score: 0 },
          { id: makeId("option"), text: "", score: 1 },
        ],
      },
    ]);

    setFormError("");
  }

  function removeQuestion(index: number) {
    if (form.questions.length <= 1) {
      setFormError("A quiz needs at least one question.");
      return;
    }

    updateForm(
      "questions",
      form.questions.filter((_, i) => i !== index)
    );
  }

  function addOption(questionIndex: number) {
    const question = form.questions[questionIndex];

    if (question.options.length >= 6) {
      setFormError("A question can have a maximum of 6 options.");
      return;
    }

    updateQuestion(questionIndex, {
      options: [
        ...question.options,
        { id: makeId("option"), text: "", score: 0 },
      ],
    });

    setFormError("");
  }

  function removeOption(questionIndex: number, optionIndex: number) {
    const question = form.questions[questionIndex];

    if (question.options.length <= 2) {
      setFormError("Each question needs at least 2 options.");
      return;
    }

    updateQuestion(questionIndex, {
      options: question.options.filter((_, i) => i !== optionIndex),
    });
  }

  function updateResult(index: number, updates: Partial<QuizResult>) {
    updateForm(
      "results",
      form.results.map((result, i) =>
        i === index ? { ...result, ...updates } : result
      )
    );
  }

  function addResult() {
    if (form.results.length >= 8) {
      setFormError("A quiz can have a maximum of 8 results.");
      return;
    }

    updateForm("results", [
      ...form.results,
      {
        id: makeId("result"),
        title: "",
        description: "",
        minScore: 0,
        maxScore: 100,
      },
    ]);

    setFormError("");
  }

  function removeResult(index: number) {
    if (form.results.length <= 2) {
      setFormError("A quiz needs at least 2 possible results.");
      return;
    }

    updateForm(
      "results",
      form.results.filter((_, i) => i !== index)
    );
  }

  /* Save quiz */

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const error = validateQuiz(form);

    if (error) {
      setFormError(error);
      return;
    }

    const slug = slugify(form.slug || form.title);

    const editId = modal?.mode === "edit" ? modal.id : null;

    if (quizzes.some((quiz) => quiz.slug === slug && quiz.id !== editId)) {
      setFormError("This quiz slug is already in use.");
      return;
    }

    setSaving(true);
    setFormError("");

    const payload = {
      ...form,
      slug,
    };

    try {
      if (editId) {
        const data = await request<{ quiz: Quiz }>(API, {
          method: "PATCH",
          body: JSON.stringify({ id: editId, ...payload }),
        });

        setQuizzes((previous) =>
          previous.map((quiz) =>
            quiz.id === editId ? { ...quiz, ...data.quiz } : quiz
          )
        );

        setToast({ type: "success", message: "Quiz updated successfully." });
      } else {
        const data = await request<{ quiz: Quiz }>(API, {
          method: "POST",
          body: JSON.stringify(payload),
        });

        setQuizzes((previous) => [data.quiz, ...previous]);

        setToast({ type: "success", message: "Quiz created successfully." });
      }

      setModal(null);
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : "Could not save quiz."
      );
    } finally {
      setSaving(false);
    }
  }

  /* JSON upload */

  async function handleJsonUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) return;

    setUploading(true);

    try {
      if (!file.name.toLowerCase().endsWith(".json")) {
        throw new Error("Please select a .json file.");
      }

      const contents = await file.text();
      const parsed: unknown = JSON.parse(contents);
      const imported = normalizeQuiz(parsed);

      const error = validateQuiz(imported);

      if (error) {
        throw new Error(error);
      }

      const slug = slugify(imported.slug || imported.title);

      if (quizzes.some((quiz) => quiz.slug === slug)) {
        throw new Error(
          "A quiz with this slug already exists. Change its slug in the JSON file."
        );
      }

      const data = await request<{ quiz: Quiz }>(API, {
        method: "POST",
        body: JSON.stringify({ ...imported, slug }),
      });

      setQuizzes((previous) => [data.quiz, ...previous]);

      setToast({
        type: "success",
        message: "Quiz imported successfully.",
      });
    } catch (error) {
      setToast({
        type: "error",
        message:
          error instanceof Error
            ? error.message
            : "Could not import this JSON file.",
      });
    } finally {
      setUploading(false);

      if (fileRef.current) {
        fileRef.current.value = "";
      }
    }
  }

  /* Delete quiz */

  async function handleDelete() {
    if (!deleteTarget) return;

    setDeleting(true);

    try {
      await request<{ success: boolean }>(
        `${API}?id=${encodeURIComponent(deleteTarget.id)}`,
        { method: "DELETE" }
      );

      setQuizzes((previous) =>
        previous.filter((quiz) => quiz.id !== deleteTarget.id)
      );

      setToast({ type: "success", message: "Quiz deleted successfully." });
      setDeleteTarget(null);
    } catch (error) {
      setToast({
        type: "error",
        message:
          error instanceof Error ? error.message : "Could not delete quiz.",
      });
    } finally {
      setDeleting(false);
    }
  }

  /* ---------------- UI ---------------- */

  return (
    <div className="min-h-screen bg-[#f6f7f3] px-5 py-8 text-[#22312c] sm:px-8 lg:px-10">
      <div className="mx-auto max-w-[1450px]">

        <p className="mb-4 text-xs font-medium text-[#89968d]">
          OWN YOUR MIND / Dashboard / Quizzes
        </p>

        {/* HERO BANNER */}

        <section className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-[#16322a] via-[#3f6b5a] to-[#6f9a86] px-7 py-9 text-white shadow-[0_30px_60px_-34px_rgba(31,61,52,0.8)] sm:px-10 sm:py-11">
          <div
            className="pointer-events-none absolute inset-0 opacity-50"
            style={{
              backgroundImage:
                "radial-gradient(rgba(255,255,255,0.14) 1px, transparent 1px)",
              backgroundSize: "26px 26px",
            }}
          />

          <div className="pointer-events-none absolute -right-16 -top-20 h-72 w-72 rounded-full bg-[#e8b88a]/25 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-28 left-20 h-64 w-64 rounded-full bg-white/10 blur-3xl" />

          <div className="relative flex flex-wrap items-center justify-between gap-7">
            <div className="max-w-[620px]">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-[#f0d5b6]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#e8b88a]" />
                Interactive Experiences
              </span>

              <h1 className="mt-4 font-serif text-[35px] font-bold leading-tight sm:text-[43px]">
                Quizzes Management
              </h1>

              <p className="mt-3 max-w-[530px] text-[15px] leading-7 text-white/80">
                Create meaningful self-discovery experiences, manage your
                questions and publish interactive quizzes for your readers.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                disabled={uploading}
                className="inline-flex items-center gap-2 rounded-full border border-white/35 bg-white/10 px-5 py-3 text-[13px] font-bold text-white backdrop-blur-sm transition hover:bg-white/20 disabled:opacity-50"
              >
                <FileIcon />
                {uploading ? "Importing..." : "Upload JSON"}
              </button>

              <button
                type="button"
                onClick={openCreate}
                className="inline-flex items-center gap-2 rounded-full bg-[#f5dfc5] px-6 py-3 text-[13px] font-bold text-[#294436] shadow-lg transition hover:-translate-y-0.5 hover:bg-white"
              >
                <PlusIcon />
                Create Quiz
              </button>

              <input
                ref={fileRef}
                type="file"
                accept=".json,application/json"
                className="hidden"
                onChange={handleJsonUpload}
              />
            </div>
          </div>
        </section>

        {/* STATS */}

        <section className="mt-7 grid gap-4 sm:grid-cols-3">
          {[
            {
              title: "Total Quizzes",
              value: quizzes.length,
              icon: <QuestionIcon />,
              tint: "#e4f1e8",
              color: "#3f6b5a",
            },
            {
              title: "Published",
              value: publishedCount,
              icon: <FileIcon />,
              tint: "#f6e8d8",
              color: "#b9825a",
            },
            {
              title: "Drafts",
              value: draftCount,
              icon: <ClockIcon />,
              tint: "#e3ebf6",
              color: "#4a6fa5",
            },
          ].map((stat) => (
            <div
              key={stat.title}
              className="rounded-[22px] border border-[#e5eae4] bg-white p-5 shadow-[0_8px_25px_-20px_rgba(31,61,52,0.3)]"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[13px] font-semibold text-[#819087]">
                    {stat.title}
                  </p>
                  <p className="mt-2 font-serif text-[32px] font-bold text-[#1f3d34]">
                    {stat.value}
                  </p>
                </div>

                <span
                  className="flex h-12 w-12 items-center justify-center rounded-2xl"
                  style={{
                    backgroundColor: stat.tint,
                    color: stat.color,
                  }}
                >
                  {stat.icon}
                </span>
              </div>
            </div>
          ))}
        </section>

        {/* QUIZ LIST */}

        <section className="mt-8 overflow-hidden rounded-[26px] border border-[#e5eae4] bg-white shadow-[0_12px_35px_-28px_rgba(31,61,52,0.35)]">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#edf0eb] px-6 py-6 sm:px-8">
            <div>
              <h2 className="font-serif text-[24px] font-bold text-[#1f3d34]">
                All Quizzes
              </h2>
              <p className="mt-1 text-[13px] text-[#89968d]">
                Manage your quiz library and publishing status.
              </p>
            </div>

            <button
              type="button"
              onClick={reload}
              className="rounded-full border border-[#dce5dc] px-4 py-2 text-[12px] font-bold text-[#3f6b5a] transition hover:bg-[#eaf2ec]"
            >
              Refresh
            </button>
          </div>

          <div className="flex flex-col gap-4 border-b border-[#edf0eb] px-6 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-8">
            <div className="relative w-full sm:max-w-[360px]">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[#89968d]">
                <SearchIcon />
              </span>

              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search quizzes..."
                className={`${inputClass} pl-11`}
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {[
                { label: "All", value: "all" },
                { label: "Published", value: "published" },
                { label: "Drafts", value: "draft" },
              ].map((item) => (
                <button
                  key={item.value}
                  type="button"
                  onClick={() =>
                    setFilter(item.value as "all" | Status)
                  }
                  className={`rounded-full px-4 py-2 text-[12px] font-bold transition ${
                    filter === item.value
                      ? "bg-[#1f3d34] text-white shadow-md"
                      : "bg-[#f2f5f0] text-[#68796f] hover:bg-[#e6eee7]"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {loadError && (
            <div className="m-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              <p>{loadError}</p>
              <button
                type="button"
                onClick={reload}
                className="mt-2 font-bold underline"
              >
                Try again
              </button>
            </div>
          )}

          {loading ? (
            <div className="px-6 py-20 text-center">
              <div className="mx-auto h-9 w-9 animate-spin rounded-full border-2 border-[#dce8de] border-t-[#3f6b5a]" />
              <p className="mt-4 text-sm text-[#829087]">
                Loading your quizzes...
              </p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="px-6 py-20 text-center">
              <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-[#eaf2ec] text-[#3f6b5a]">
                <QuestionIcon />
              </span>

              <h3 className="mt-5 font-serif text-[23px] font-bold text-[#1f3d34]">
                {quizzes.length === 0
                  ? "Your quiz library is waiting"
                  : "No matching quizzes"}
              </h3>

              <p className="mx-auto mt-2 max-w-[380px] text-sm leading-6 text-[#829087]">
                {quizzes.length === 0
                  ? "Create your first quiz manually or upload an existing JSON quiz file."
                  : "Try changing your search or selected status filter."}
              </p>

              {quizzes.length === 0 && (
                <button
                  type="button"
                  onClick={openCreate}
                  className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#1f3d34] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#3f6b5a]"
                >
                  <PlusIcon />
                  Create your first quiz
                </button>
              )}
            </div>
          ) : (
            <div className="divide-y divide-[#edf0eb]">
              {filtered.map((quiz) => (
                <article
                  key={quiz.id}
                  className="flex flex-col gap-5 px-6 py-6 transition hover:bg-[#fcfdfb] sm:flex-row sm:items-center sm:justify-between sm:px-8"
                >
                  <div className="flex min-w-0 items-start gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#eaf2ec] text-[#3f6b5a]">
                      <QuestionIcon />
                    </div>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-serif text-[19px] font-bold text-[#1f3d34]">
                          {quiz.title}
                        </h3>

                        <span
                          className={`rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wider ${
                            quiz.status === "published"
                              ? "bg-[#e6f2e8] text-[#39704e]"
                              : "bg-[#f6eee2] text-[#a27645]"
                          }`}
                        >
                          {quiz.status}
                        </span>
                      </div>

                      <p className="mt-1 max-w-[650px] truncate text-[13px] text-[#829087]">
                        {quiz.description}
                      </p>

                      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] font-semibold text-[#87948c]">
                        <span>{quiz.category}</span>
                        <span>{quiz.questions.length} questions</span>
                        <span>{quiz.estimatedMinutes} min</span>
                        <span>{quiz.results.length} results</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openEdit(quiz)}
                      className="inline-flex items-center gap-2 rounded-full border border-[#dce5dc] px-4 py-2.5 text-[12px] font-bold text-[#3f6b5a] transition hover:bg-[#eaf2ec]"
                    >
                      <EditIcon />
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => setDeleteTarget(quiz)}
                      aria-label={`Delete ${quiz.title}`}
                      className="flex h-10 w-10 items-center justify-center rounded-full border border-[#f0dede] text-[#b46a61] transition hover:bg-[#fff0ee]"
                    >
                      <TrashIcon />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}

          {!loading && (
            <div className="border-t border-[#edf0eb] px-6 py-4 text-[12px] text-[#89968d] sm:px-8">
              Showing {filtered.length} of {quizzes.length} quizzes
            </div>
          )}
        </section>

        {/* JSON FORMAT HELP */}

        <section className="mt-6 rounded-[22px] border border-[#e3e9e2] bg-[#edf3ed] p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#3f6b5a]">
              <FileIcon />
            </span>

            <div className="min-w-0">
              <h3 className="font-serif text-[18px] font-bold text-[#1f3d34]">
                JSON Import Format
              </h3>

              <p className="mt-1 text-[13px] leading-6 text-[#66776c]">
                Your JSON file must contain title, slug, description,
                category, status, estimatedMinutes, questions and results.
                Each option needs a text and numeric score. Each result needs
                a title, description, minScore and maxScore.
              </p>

              <button
                type="button"
                onClick={() => {
                  const example = {
                    title: "Discover Your Personality",
                    slug: "discover-your-personality",
                    description: "Explore your personality through these questions.",
                    category: "Self Discovery",
                    status: "draft",
                    estimatedMinutes: 3,
                    questions: [
                      {
                        id: "question-1",
                        prompt: "How do you prefer to spend your free time?",
                        options: [
                          { id: "option-1", text: "With friends", score: 2 },
                          { id: "option-2", text: "Reading or learning", score: 1 },
                          { id: "option-3", text: "Enjoying quiet time", score: 0 }
                        ]
                      }
                    ],
                    results: [
                      {
                        id: "result-1",
                        title: "Social Explorer",
                        description: "You enjoy connecting with people.",
                        minScore: 2,
                        maxScore: 2
                      },
                      {
                        id: "result-2",
                        title: "Quiet Thinker",
                        description: "You appreciate peaceful moments.",
                        minScore: 0,
                        maxScore: 1
                      }
                    ]
                  };

                  const blob = new Blob(
                    [JSON.stringify(example, null, 2)],
                    { type: "application/json" }
                  );

                  const url = URL.createObjectURL(blob);
                  const link = document.createElement("a");
                  link.href = url;
                  link.download = "quiz-template.json";
                  link.click();
                  URL.revokeObjectURL(url);
                }}
                className="mt-3 inline-flex items-center gap-2 text-[12px] font-bold text-[#3f6b5a] underline underline-offset-4 hover:text-[#1f3d34]"
              >
                Download sample JSON template
              </button>
            </div>
          </div>
        </section>
      </div>

      {/* CREATE / EDIT MODAL */}

      {modal && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-[#10251d]/55 p-3 backdrop-blur-sm sm:p-6">
          <div className="my-4 w-full max-w-[1050px] overflow-hidden rounded-[26px] bg-[#f9faf6] shadow-2xl">
            <div className="sticky top-0 z-20 flex items-center justify-between gap-4 border-b border-[#e4eae2] bg-white px-5 py-5 sm:px-8">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#9a8b71]">
                  OWN YOUR MIND / QUIZ STUDIO
                </p>

                <h2 className="mt-1 font-serif text-[24px] font-bold text-[#1f3d34] sm:text-[28px]">
                  {modal.mode === "edit" ? "Edit Quiz" : "Create New Quiz"}
                </h2>
              </div>

              <button
                type="button"
                onClick={closeModal}
                disabled={saving}
                aria-label="Close editor"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#f1f4ef] text-[#52665a] transition hover:bg-[#e5eee5]"
              >
                <CloseIcon />
              </button>
            </div>

            <form onSubmit={handleSave}>
              <div className="space-y-8 p-5 sm:p-8">

                {/* BASIC DETAILS */}

                <section>
                  <SectionTitle
                    number="01"
                    title="Quiz Details"
                    description="Start with the basic information readers will see."
                  />

                  <div className="grid gap-5 sm:grid-cols-2">
                    <Field label="Quiz Title *">
                      <input
                        value={form.title}
                        onChange={(event) => {
                          const value = event.target.value;

                          updateForm("title", value);

                          if (!slugTouched) {
                            updateForm("slug", slugify(value));
                          }
                        }}
                        placeholder="e.g. Discover Your Personality"
                        className={inputClass}
                        maxLength={120}
                      />
                    </Field>

                    <Field label="URL Slug *">
                      <input
                        value={form.slug}
                        onChange={(event) => {
                          setSlugTouched(true);
                          updateForm("slug", event.target.value);
                        }}
                        placeholder="discover-your-personality"
                        className={inputClass}
                        maxLength={120}
                      />
                    </Field>

                    <Field label="Category *">
                      <input
                        value={form.category}
                        onChange={(event) =>
                          updateForm("category", event.target.value)
                        }
                        placeholder="e.g. Self Discovery"
                        className={inputClass}
                        maxLength={60}
                      />
                    </Field>

                    <Field label="Estimated Time (minutes) *">
                      <input
                        type="number"
                        min={1}
                        max={60}
                        value={form.estimatedMinutes}
                        onChange={(event) =>
                          updateForm(
                            "estimatedMinutes",
                            Number(event.target.value)
                          )
                        }
                        className={inputClass}
                      />
                    </Field>

                    <div className="sm:col-span-2">
                      <Field label="Quiz Description *">
                        <textarea
                          value={form.description}
                          onChange={(event) =>
                            updateForm("description", event.target.value)
                          }
                          placeholder="Write a short introduction to this quiz..."
                          className={`${inputClass} min-h-[110px] resize-y`}
                          maxLength={500}
                        />
                      </Field>
                    </div>

                    <Field label="Publishing Status">
                      <select
                        value={form.status}
                        onChange={(event) =>
                          updateForm(
                            "status",
                            event.target.value as Status
                          )
                        }
                        className={inputClass}
                      >
                        <option value="draft">Save as Draft</option>
                        <option value="published">Publish Quiz</option>
                      </select>
                    </Field>
                  </div>
                </section>

                <div className="h-px bg-[#e5eae4]" />

                {/* QUESTIONS */}

                <section>
                  <SectionTitle
                    number="02"
                    title="Questions & Answers"
                    description="Add questions and give each answer a score from 0 to 100."
                  />

                  <div className="space-y-5">
                    {form.questions.map((question, questionIndex) => (
                      <div
                        key={question.id}
                        className="rounded-[22px] border border-[#e0e8df] bg-white p-5 sm:p-6"
                      >
                        <div className="mb-5 flex items-center justify-between gap-3">
                          <div className="flex items-center gap-2">
                            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#eaf2ec] text-xs font-bold text-[#3f6b5a]">
                              {String(questionIndex + 1).padStart(2, "0")}
                            </span>

                            <h4 className="font-serif text-[17px] font-bold text-[#1f3d34]">
                              Question {questionIndex + 1}
                            </h4>
                          </div>

                          <button
                            type="button"
                            onClick={() => removeQuestion(questionIndex)}
                            className="text-[12px] font-bold text-[#b46a61] hover:underline"
                          >
                            Remove
                          </button>
                        </div>

                        <Field label="Question Text *">
                          <textarea
                            value={question.prompt}
                            onChange={(event) =>
                              updateQuestion(questionIndex, {
                                prompt: event.target.value,
                              })
                            }
                            placeholder="Write your question here..."
                            className={`${inputClass} min-h-[80px] resize-y`}
                            maxLength={300}
                          />
                        </Field>

                        <div className="mt-5">
                          <div className="mb-3 flex items-center justify-between gap-3">
                            <p className="text-[12px] font-bold text-[#53675b]">
                              Answer Options & Scores
                            </p>

                            <span className="text-[11px] text-[#8c9990]">
                              {question.options.length}/6 options
                            </span>
                          </div>

                          <div className="space-y-3">
                            {question.options.map((option, optionIndex) => (
                              <div
                                key={option.id}
                                className="flex flex-col gap-3 rounded-2xl bg-[#f7f9f5] p-3 sm:flex-row sm:items-center"
                              >
                                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white text-xs font-bold text-[#8a998f]">
                                  {String.fromCharCode(65 + optionIndex)}
                                </span>

                                <input
                                  value={option.text}
                                  onChange={(event) =>
                                    updateOption(
                                      questionIndex,
                                      optionIndex,
                                      { text: event.target.value }
                                    )
                                  }
                                  placeholder={`Answer option ${optionIndex + 1}`}
                                  className={`${inputClass} min-w-0 flex-1 bg-white`}
                                  maxLength={160}
                                />

                                <div className="flex shrink-0 items-center gap-2">
                                  <label className="text-[11px] font-bold text-[#819087]">
                                    Score
                                  </label>

                                  <input
                                    type="number"
                                    min={0}
                                    max={100}
                                    value={option.score}
                                    onChange={(event) =>
                                      updateOption(
                                        questionIndex,
                                        optionIndex,
                                        { score: Number(event.target.value) }
                                      )
                                    }
                                    className="w-[75px] rounded-xl border border-[#dce5dc] bg-white px-3 py-2.5 text-center text-sm font-bold text-[#3f6b5a] outline-none focus:border-[#6f9a86]"
                                  />

                                  <button
                                    type="button"
                                    onClick={() =>
                                      removeOption(
                                        questionIndex,
                                        optionIndex
                                      )
                                    }
                                    aria-label="Remove option"
                                    className="flex h-9 w-9 items-center justify-center rounded-xl text-[#b46a61] hover:bg-[#fff0ee]"
                                  >
                                    <CloseIcon />
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>

                          <button
                            type="button"
                            onClick={() => addOption(questionIndex)}
                            className="mt-3 inline-flex items-center gap-2 text-[12px] font-bold text-[#3f6b5a] hover:underline"
                          >
                            <PlusIcon />
                            Add answer option
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={addQuestion}
                    className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-[#9db5a3] bg-[#f1f6f0] px-5 py-4 text-[13px] font-bold text-[#3f6b5a] transition hover:bg-[#e8f1e7]"
                  >
                    <PlusIcon />
                    Add another question
                  </button>
                </section>

                <div className="h-px bg-[#e5eae4]" />

                {/* RESULTS */}

                <section>
                  <SectionTitle
                    number="03"
                    title="Quiz Results"
                    description="Create result profiles and assign the score ranges that trigger each result."
                  />

                  <div className="mb-5 rounded-2xl border border-[#eadcc7] bg-[#fbf5eb] p-4 text-[12px] leading-6 text-[#806b4e]">
                    <strong>How scoring works:</strong> Each selected answer
                    contributes its score. The quiz result is selected using
                    the total score and the matching minimum and maximum
                    score range. Make sure your ranges cover the possible
                    total scores without unintended gaps.
                  </div>

                  <div className="space-y-4">
                    {form.results.map((result, index) => (
                      <div
                        key={result.id}
                        className="rounded-[22px] border border-[#e0e8df] bg-white p-5 sm:p-6"
                      >
                        <div className="mb-4 flex items-center justify-between">
                          <h4 className="font-serif text-[17px] font-bold text-[#1f3d34]">
                            Result Profile {index + 1}
                          </h4>

                          <button
                            type="button"
                            onClick={() => removeResult(index)}
                            className="text-[12px] font-bold text-[#b46a61] hover:underline"
                          >
                            Remove
                          </button>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                          <Field label="Result Title *">
                            <input
                              value={result.title}
                              onChange={(event) =>
                                updateResult(index, {
                                  title: event.target.value,
                                })
                              }
                              placeholder="e.g. The Thoughtful Explorer"
                              className={inputClass}
                              maxLength={100}
                            />
                          </Field>

                          <div className="grid grid-cols-2 gap-3">
                            <Field label="Minimum Score *">
                              <input
                                type="number"
                                min={0}
                                max={10000}
                                value={result.minScore}
                                onChange={(event) =>
                                  updateResult(index, {
                                    minScore: Number(event.target.value),
                                  })
                                }
                                className={inputClass}
                              />
                            </Field>

                            <Field label="Maximum Score *">
                              <input
                                type="number"
                                min={0}
                                max={10000}
                                value={result.maxScore}
                                onChange={(event) =>
                                  updateResult(index, {
                                    maxScore: Number(event.target.value),
                                  })
                                }
                                className={inputClass}
                              />
                            </Field>
                          </div>

                          <div className="sm:col-span-2">
                            <Field label="Result Description *">
                              <textarea
                                value={result.description}
                                onChange={(event) =>
                                  updateResult(index, {
                                    description: event.target.value,
                                  })
                                }
                                placeholder="Explain what this result means..."
                                className={`${inputClass} min-h-[90px] resize-y`}
                                maxLength={500}
                              />
                            </Field>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={addResult}
                    className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-[#9db5a3] bg-[#f1f6f0] px-5 py-4 text-[13px] font-bold text-[#3f6b5a] transition hover:bg-[#e8f1e7]"
                  >
                    <PlusIcon />
                    Add another result profile
                  </button>
                </section>

                {formError && (
                  <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-[13px] font-medium text-red-700">
                    {formError}
                  </div>
                )}
              </div>

              {/* FORM FOOTER */}

              <div className="sticky bottom-0 flex flex-wrap items-center justify-between gap-3 border-t border-[#e4eae2] bg-white px-5 py-5 sm:px-8">
                <p className="hidden text-[11px] text-[#89968d] sm:block">
                  {form.questions.length} questions · {form.results.length} results
                </p>

                <div className="ml-auto flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={closeModal}
                    disabled={saving}
                    className="rounded-full border border-[#dce5dc] px-6 py-3 text-[13px] font-bold text-[#607268] transition hover:bg-[#f4f6f2] disabled:opacity-50"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center gap-2 rounded-full bg-gradient-to-b from-[#3f6b5a] to-[#1f3d34] px-7 py-3 text-[13px] font-bold text-white shadow-lg transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {saving
                      ? "Saving..."
                      : modal.mode === "edit"
                        ? "Save Changes"
                        : "Create Quiz"}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION */}

      {deleteTarget && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-[#10251d]/55 p-4 backdrop-blur-sm">
          <div className="w-full max-w-[420px] rounded-[26px] bg-white p-7 shadow-2xl">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#fff0ee] text-[#b46a61]">
              <TrashIcon />
            </div>

            <h3 className="mt-5 font-serif text-[24px] font-bold text-[#1f3d34]">
              Delete this quiz?
            </h3>

            <p className="mt-2 text-[13px] leading-6 text-[#829087]">
              You are about to delete{" "}
              <strong className="text-[#344b40]">
                {deleteTarget.title}
              </strong>
              . This action cannot be undone.
            </p>

            <div className="mt-7 flex gap-3">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                disabled={deleting}
                className="flex-1 rounded-full border border-[#dce5dc] px-4 py-3 text-[13px] font-bold text-[#607268] hover:bg-[#f4f6f2]"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleDelete}
                disabled={deleting}
                className="flex-1 rounded-full bg-[#a6534b] px-4 py-3 text-[13px] font-bold text-white transition hover:bg-[#8f4039] disabled:opacity-60"
              >
                {deleting ? "Deleting..." : "Delete Quiz"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TOAST */}

      {toast && (
        <div
          className={`fixed bottom-6 right-6 z-[80] max-w-[calc(100vw-48px)] rounded-2xl px-5 py-4 text-[13px] font-semibold text-white shadow-2xl ${
            toast.type === "success" ? "bg-[#285640]" : "bg-[#a6534b]"
          }`}
          role="status"
        >
          {toast.message}
        </div>
      )}
    </div>
  );
}
