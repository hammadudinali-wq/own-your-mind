import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getPublishedPersonalStoryBySlug,
} from "@/lib/personal-stories";
import SiteHeader from "@/components/site/SiteHeader";
import SiteFooter from "@/components/site/SiteFooter";


type PageProps = {
  params: Promise<{ slug: string }>;
};

export const instant = false;

export default async function PersonalStoryDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const story = await getPublishedPersonalStoryBySlug(slug);

  if (!story) notFound();

  const paragraphs = story.content
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

  return (
    <main className="min-h-screen bg-[#f7f5ef] text-[#22312c]">
      <SiteHeader />

      <section className="relative overflow-hidden border-b border-[#dfe7e1] bg-[#eaf2ec] px-5 pb-16 pt-12 sm:pb-24 sm:pt-16">
        <div className="pointer-events-none absolute -right-24 -top-20 h-80 w-80 rounded-full bg-[#b9d7c2]/40 blur-3xl" />

        <div className="relative mx-auto max-w-4xl">
          <Link
            href="/personal-stories"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#527461] transition hover:text-[#1f3d34]"
          >
            <span aria-hidden="true">←</span> All personal stories
          </Link>

          <div className="mt-12">
            <span className="inline-flex rounded-full border border-[#b8cdbd] bg-white/70 px-4 py-2 text-[11px] font-bold uppercase tracking-[0.2em] text-[#3f6b5a]">
              Community story
            </span>

            <h1 className="mt-7 text-3xl font-semibold leading-tight tracking-tight sm:text-5xl">
              {story.title}
            </h1>

            <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3 text-sm text-[#64756c]">
              <span className="font-semibold text-[#3f6b5a]">
                {story.authorDisplayName}
              </span>

              {story.publishedAt && (
                <>
                  <span className="hidden text-[#b1beb4] sm:inline">•</span>
                  <time dateTime={story.publishedAt}>
                    {new Date(story.publishedAt).toLocaleDateString(
                      "en-US",
                      {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      }
                    )}
                  </time>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      <article className="mx-auto max-w-4xl px-5 py-14 sm:px-8 sm:py-20">
        <div className="rounded-3xl border border-[#e1e8e0] bg-white px-6 py-9 shadow-[0_10px_40px_rgba(31,61,52,0.04)] sm:px-12 sm:py-14">
          <div className="mb-9 font-serif text-5xl italic text-[#a5bfa9]">
            “
          </div>

          <div className="space-y-7">
            {paragraphs.map((paragraph, index) => (
              <p
                key={index}
                className="whitespace-pre-wrap text-[15px] leading-8 text-[#526158] sm:text-base sm:leading-9"
              >
                {paragraph}
              </p>
            ))}
          </div>

          <div className="mt-12 border-t border-[#e8eee8] pt-8">
            <p className="font-serif text-xl italic text-[#6f9a86]">
              Thank you for being part of this community.
            </p>
            <p className="mt-2 text-sm text-[#89958d]">
              Shared with OWN YOUR MIND.
            </p>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-5 rounded-2xl border border-[#dfe7e1] bg-[#eaf2ec] p-7 sm:flex-row">
          <div>
            <h2 className="text-xl font-semibold">
              Have a story of your own?
            </h2>
            <p className="mt-2 text-sm leading-6 text-[#718078]">
              Your experience could inspire someone in our community.
            </p>
          </div>

          <Link
            href="/write-a-story"
            className="shrink-0 rounded-full bg-[#1f3d34] px-6 py-3.5 text-sm font-bold text-white transition hover:bg-[#315b4d]"
          >
            Share your story ↗
          </Link>
        </div>

        <div className="mt-8 text-center">
          <Link
            href="/personal-stories"
            className="text-sm font-semibold text-[#527461] hover:underline"
          >
            ← Back to all stories
          </Link>
        </div>
      </article>

      <SiteFooter />
    </main>
  );
}




