import { connection } from "next/server";
import Link from "next/link";
import { getPublishedQuizzes } from "@/lib/public-quizzes";

export const instant = false;

export default async function QuizzesPage() {
  await connection();

  const allQuizzes = await getPublishedQuizzes();

  const quizzes = allQuizzes.filter(
    (quiz) => quiz.questions.length > 0 && quiz.results.length > 0
  );

  return (
    <main className="min-h-screen bg-[#f7f5ef] px-4 py-12 text-[#22312c] sm:py-16">
      <div className="mx-auto max-w-6xl">
        <div className="mb-10">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#3f6b5a] transition hover:text-[#1f3d34]"
          >
            <span aria-hidden="true">←</span>
            Back to Home
          </Link>

          <div className="mt-12 max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-[0.22em] text-[#9a7657]">
              OWN YOUR MIND
            </span>

            <h1 className="mt-4 text-4xl font-bold tracking-tight text-[#22312c] sm:text-5xl">
              Discover Your Mind
            </h1>

            <p className="mt-5 text-base leading-8 text-[#66736c] sm:text-lg">
              Explore thoughtful quizzes designed to help you understand
              yourself, reflect on your experiences, and discover new
              perspectives.
            </p>
          </div>
        </div>

        <div className="mb-7 flex flex-wrap items-center justify-between gap-3 border-b border-[#deded3] pb-5">
          <h2 className="text-lg font-bold text-[#22312c]">
            Explore Quizzes
          </h2>

          <span className="rounded-full bg-[#e9eee8] px-4 py-2 text-sm font-semibold text-[#3f6b5a]">
            {quizzes.length} {quizzes.length === 1 ? "Quiz" : "Quizzes"}
          </span>
        </div>

        {quizzes.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {quizzes.map((quiz) => (
              <article
                key={quiz.id}
                className="group flex h-full flex-col rounded-2xl border border-[#e5e2d8] bg-white p-6 shadow-[0_8px_30px_rgba(34,49,44,0.04)] transition duration-300 hover:-translate-y-1 hover:border-[#b8c9bd] hover:shadow-[0_16px_40px_rgba(34,49,44,0.09)]"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="rounded-full bg-[#edf2ed] px-3 py-1.5 text-xs font-bold text-[#3f6b5a]">
                    {quiz.category || "Personal Growth"}
                  </span>

                  <span className="text-xs font-medium text-[#89928c]">
                    {quiz.estimatedMinutes} min
                  </span>
                </div>

                <h3 className="mt-6 text-xl font-bold leading-snug text-[#22312c] transition group-hover:text-[#3f6b5a]">
                  {quiz.title}
                </h3>

                <p className="mt-3 flex-1 text-sm leading-7 text-[#748078]">
                  {quiz.description || "Take this quiz and discover more about yourself."}
                </p>

                <div className="mt-6 flex items-center justify-between border-t border-[#eeece5] pt-5">
                  <span className="text-xs font-medium text-[#89928c]">
                    {quiz.questions.length}{" "}
                    {quiz.questions.length === 1 ? "Question" : "Questions"}
                  </span>

                  <Link
                    href={`/quizzes/${encodeURIComponent(quiz.slug)}`}
                    className="inline-flex items-center gap-2 rounded-full bg-[#3f6b5a] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#2d5142] focus:outline-none focus:ring-2 focus:ring-[#3f6b5a] focus:ring-offset-2"
                  >
                    Start Quiz
                    <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-[#d8d9ce] bg-white/70 px-6 py-16 text-center">
            <h2 className="text-xl font-bold text-[#22312c]">
              No quizzes available yet
            </h2>

            <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-[#748078]">
              New quizzes will appear here once they are published.
              Please check back soon.
            </p>

            <Link
              href="/"
              className="mt-7 inline-flex rounded-full bg-[#3f6b5a] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#2d5142]"
            >
              Return Home
            </Link>
          </div>
        )}
      </div>
    </main>
  );
}
