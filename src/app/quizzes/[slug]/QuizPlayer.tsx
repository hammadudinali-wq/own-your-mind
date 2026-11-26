"use client";

import Link from "next/link";

import { useMemo, useState } from "react";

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
  estimatedMinutes: number;
  questions: QuizQuestion[];
  results: QuizResult[];
};

type QuizPlayerProps = {
  quiz: Quiz;
};

export default function QuizPlayer({ quiz }: QuizPlayerProps) {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [showResult, setShowResult] = useState(false);

  const question = quiz.questions[currentQuestion];
  const selectedOptionId = question ? answers[question.id] : undefined;

  const answeredCount = Object.keys(answers).length;
  const progress = Math.round(
    (answeredCount / quiz.questions.length) * 100
  );

  const totalScore = useMemo(() => {
    return quiz.questions.reduce((total, item) => {
      const selectedId = answers[item.id];
      const selectedOption = item.options.find(
        (option) => option.id === selectedId
      );

      return total + (selectedOption?.score ?? 0);
    }, 0);
  }, [answers, quiz.questions]);

  const finalResult = useMemo(() => {
    return (
      quiz.results.find(
        (result) =>
          totalScore >= result.minScore &&
          totalScore <= result.maxScore
      ) ?? null
    );
  }, [quiz.results, totalScore]);

  function selectAnswer(optionId: string) {
    if (!question || showResult) return;

    setAnswers((previous) => ({
      ...previous,
      [question.id]: optionId,
    }));
  }

  function goNext() {
    if (!selectedOptionId) return;

    if (currentQuestion === quiz.questions.length - 1) {
      if (answeredCount === quiz.questions.length) {
        setShowResult(true);
      }
      return;
    }

    setCurrentQuestion((previous) => previous + 1);
  }

  function goBack() {
    if (currentQuestion > 0) {
      setCurrentQuestion((previous) => previous - 1);
    }
  }

  function restartQuiz() {
    setAnswers({});
    setCurrentQuestion(0);
    setShowResult(false);
  }

  if (!question) {
    return (
      <div className="rounded-[28px] border border-[#dfe7e1] bg-white p-8 text-center shadow-sm">
        <h1 className="font-serif text-2xl font-bold text-[#1f3d34]">
          Quiz unavailable
        </h1>
        <Link href="/" className="mt-5 inline-block text-sm font-semibold text-[#3f6b5a]">
          Return to homepage
        </Link>
      </div>
    );
  }

  if (showResult) {
    return (
      <section className="overflow-hidden rounded-[32px] border border-[#dfe7e1] bg-white shadow-[0_24px_70px_-35px_rgba(31,61,52,0.35)]">
        <div className="bg-[#1f3d34] px-7 py-12 text-center text-white sm:px-12">
          <span className="text-xs font-bold uppercase tracking-[0.25em] text-[#e8b88a]">
            Your Results
          </span>

          <h1 className="mt-5 font-serif text-3xl font-bold sm:text-4xl">
            Your journey of self-discovery
          </h1>

          <p className="mx-auto mt-4 max-w-lg text-sm leading-7 text-white/75">
            You have completed {quiz.title}. Here is your result.
          </p>
        </div>

        <div className="px-6 py-10 text-center sm:px-12 sm:py-14">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#eaf2ec] text-3xl text-[#3f6b5a]">
            ✦
          </div>

          {finalResult ? (
            <>
              <p className="mt-7 text-xs font-bold uppercase tracking-[0.2em] text-[#b9825a]">
                Your result profile
              </p>

              <h2 className="mt-3 font-serif text-3xl font-bold text-[#1f3d34] sm:text-4xl">
                {finalResult.title}
              </h2>

              <p className="mx-auto mt-5 max-w-xl text-base leading-8 text-[#5d6d66]">
                {finalResult.description}
              </p>
            </>
          ) : (
            <>
              <h2 className="mt-6 font-serif text-2xl font-bold text-[#1f3d34]">
                Your answers are complete
              </h2>
              <p className="mt-3 text-sm leading-7 text-[#5d6d66]">
                We could not match your score to a result profile. Please
                contact the site administrator.
              </p>
            </>
          )}

          <div className="mx-auto mt-9 max-w-sm rounded-2xl bg-[#f7f5ef] p-5">
            <p className="text-xs font-bold uppercase tracking-widest text-[#718078]">
              Your total score
            </p>
            <p className="mt-2 font-serif text-4xl font-bold text-[#1f3d34]">
              {totalScore}
            </p>
          </div>

          <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
            <button
              type="button"
              onClick={restartQuiz}
              className="rounded-full bg-[#1f3d34] px-8 py-4 text-sm font-bold text-white transition hover:bg-[#3f6b5a]"
            >
              Retake Quiz
            </button>

            <Link
              href="/"
              className="rounded-full border border-[#dfe7e1] px-8 py-4 text-sm font-bold text-[#1f3d34] transition hover:bg-[#f7f5ef]"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="overflow-hidden rounded-[32px] border border-[#dfe7e1] bg-white shadow-[0_24px_70px_-35px_rgba(31,61,52,0.35)]">
      <div className="bg-[#1f3d34] px-7 py-9 text-white sm:px-10 sm:py-11">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold text-[#e8b88a]">
            {quiz.category || "Self-Discovery"}
          </span>

          <span className="text-xs font-medium text-white/70">
            {quiz.estimatedMinutes} min read
          </span>
        </div>

        <h1 className="mt-7 font-serif text-3xl font-bold leading-tight sm:text-4xl">
          {quiz.title}
        </h1>

        {quiz.description && (
          <p className="mt-4 max-w-xl text-sm leading-7 text-white/75">
            {quiz.description}
          </p>
        )}
      </div>

      <div className="px-6 py-8 sm:px-10 sm:py-10">
        <div className="mb-9">
          <div className="mb-3 flex items-center justify-between gap-4">
            <span className="text-xs font-bold uppercase tracking-widest text-[#718078]">
              Question {currentQuestion + 1} of {quiz.questions.length}
            </span>

            <span className="text-xs font-bold text-[#3f6b5a]">
              {progress}% completed
            </span>
          </div>

          <div
            className="h-2 overflow-hidden rounded-full bg-[#eaf2ec]"
            role="progressbar"
            aria-valuenow={progress}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className="h-full rounded-full bg-[#6f9a86] transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#b9825a]">
          Choose one answer
        </p>

        <h2 className="mt-4 font-serif text-2xl font-bold leading-snug text-[#1f3d34] sm:text-3xl">
          {question.prompt}
        </h2>

        <div className="mt-8 grid gap-3">
          {question.options.map((option, index) => {
            const isSelected = selectedOptionId === option.id;

            return (
              <button
                key={option.id}
                type="button"
                onClick={() => selectAnswer(option.id)}
                aria-pressed={isSelected}
                className={`flex w-full items-center gap-4 rounded-2xl border p-4 text-left transition-all duration-200 sm:p-5 ${
                  isSelected
                    ? "border-[#3f6b5a] bg-[#eaf2ec] shadow-[0_8px_22px_-15px_rgba(31,61,52,0.45)]"
                    : "border-[#e6ebe7] bg-white hover:border-[#9bb9a8] hover:bg-[#fafbf9]"
                }`}
              >
                <span
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-bold ${
                    isSelected
                      ? "bg-[#1f3d34] text-white"
                      : "bg-[#f1f4f0] text-[#3f6b5a]"
                  }`}
                >
                  {String.fromCharCode(65 + index)}
                </span>

                <span
                  className={`flex-1 text-sm font-medium leading-6 ${
                    isSelected ? "text-[#1f3d34]" : "text-[#4d5e55]"
                  }`}
                >
                  {option.text}
                </span>

                <span
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                    isSelected
                      ? "border-[#3f6b5a] bg-[#3f6b5a]"
                      : "border-[#cbd7ce]"
                  }`}
                >
                  {isSelected && (
                    <span className="h-2 w-2 rounded-full bg-white" />
                  )}
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-10 flex items-center justify-between gap-3 border-t border-[#edf0ed] pt-7">
          <button
            type="button"
            onClick={goBack}
            disabled={currentQuestion === 0}
            className="rounded-full border border-[#dfe7e1] px-6 py-3 text-sm font-bold text-[#3f6b5a] transition hover:bg-[#f7f5ef] disabled:cursor-not-allowed disabled:opacity-40"
          >
            Previous
          </button>

          <button
            type="button"
            onClick={goNext}
            disabled={!selectedOptionId}
            className="rounded-full bg-[#1f3d34] px-7 py-3 text-sm font-bold text-white transition hover:bg-[#3f6b5a] disabled:cursor-not-allowed disabled:opacity-40"
          >
            {currentQuestion === quiz.questions.length - 1
              ? "See My Results"
              : "Next Question"}
            <span className="ml-2" aria-hidden="true">
              →
            </span>
          </button>
        </div>
      </div>
    </section>
  );
}


