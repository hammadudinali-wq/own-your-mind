import { connection } from "next/server";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPublishedQuizBySlug } from "@/lib/public-quizzes";
import QuizPlayer from "./QuizPlayer";


export const instant = false;
type QuizPageProps = {
  params: Promise<{ slug: string }>;
};

export default async function QuizPage({ params }: QuizPageProps) {
  await connection();
  const { slug } = await params;
  const quiz = await getPublishedQuizBySlug(slug);

  if (!quiz || quiz.questions.length === 0 || quiz.results.length === 0) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-[#f7f5ef] px-4 py-12 text-[#22312c] sm:py-16">
      <div className="mx-auto max-w-3xl">
        <div className="mb-10 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-semibold tracking-wide text-[#3f6b5a] transition hover:text-[#1f3d34]"
          >
            <span aria-hidden="true">←</span>
            OWN YOUR MIND
          </Link>
        </div>

        <QuizPlayer quiz={quiz} />

        <p className="mt-10 text-center text-xs leading-6 text-[#718078]">
          This quiz is for self-reflection and personal exploration. It is not
          a clinical assessment or diagnosis.
        </p>
      </div>
    </main>
  );
}





