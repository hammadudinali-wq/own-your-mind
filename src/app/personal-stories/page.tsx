import WebsiteHeading from "@/components/site/WebsiteHeading";
import { connection } from "next/server";
import { Suspense } from "react";
import Link from "next/link";
import { getPublishedPersonalStories } from "@/lib/personal-stories";
import SiteHeader from "@/components/site/SiteHeader";



async function PersonalStoriesContent() {
  await connection();
  const stories = await getPublishedPersonalStories(50);

  return (
    <main className="min-h-screen bg-[#f7f5ef] text-[#22312c]">
      <SiteHeader />

      <section className="relative overflow-hidden border-b border-[#dfe7e1] bg-[#eaf2ec] px-5 pb-20 pt-20 sm:pb-28 sm:pt-28">
        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[#b9d7c2]/40 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-[#e8b88a]/25 blur-3xl" />

        <div className="relative mx-auto max-w-5xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#b8cdbd] bg-white/70 px-4 py-2 text-xs font-bold uppercase tracking-[0.2em] text-[#3f6b5a]">
            <span className="h-2 w-2 rounded-full bg-[#6f9a86]" />
            Real voices · Real experiences
          </span>

          <h1 className="mx-auto mt-7 max-w-4xl text-4xl font-semibold leading-tight tracking-tight sm:text-6xl">
            Every story has the power to{" "}
            <span className="font-serif italic text-[#6f9a86]">
              inspire.
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-[#64756c] sm:text-lg">
            A collection of personal experiences, lessons and moments shared
            by people from our community. Read, reflect and discover that
            you&apos;re not alone in your journey.
          </p>

          <Link
            href="/write-a-story"
            className="mt-9 inline-flex items-center gap-3 rounded-full bg-[#1f3d34] px-7 py-4 text-sm font-bold text-white shadow-lg shadow-[#1f3d34]/15 transition hover:-translate-y-1 hover:bg-[#315b4d]"
          >
            Share Your Story <span aria-hidden="true">↗</span>
          </Link>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-24">
        <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#6f9a86]">
              Community journal
            </p>
            <WebsiteHeading id="stories-list" fallback="Stories worth sharing" as="h2" className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl" />
            <p className="mt-3 text-sm leading-7 text-[#718078]">
              Thoughtful words and experiences from our community.
            </p>
          </div>

          <span className="text-sm font-medium text-[#718078]">
            {stories.length} {stories.length === 1 ? "story" : "stories"}
          </span>
        </div>

        {stories.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-[#cbd9ce] bg-white px-6 py-20 text-center">
            <div className="text-4xl text-[#6f9a86]">✦</div>
            <WebsiteHeading id="stories-empty" fallback="The first story starts here." as="h3" className="mt-5 text-2xl font-semibold" />
            <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-[#718078]">
              Our community journal is waiting for its first published story.
              Have an experience you&apos;d like to share?
            </p>
            <Link
              href="/write-a-story"
              className="mt-7 inline-flex rounded-full bg-[#1f3d34] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#315b4d]"
            >
              Write your story
            </Link>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {stories.map((story, index) => (
              <article
                key={story.id}
                className="group flex h-full flex-col rounded-3xl border border-[#e0e7df] bg-white p-7 transition duration-300 hover:-translate-y-1 hover:border-[#a8c1ae] hover:shadow-xl hover:shadow-[#1f3d34]/5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold tracking-[0.15em] text-[#6f9a86]">
                    COMMUNITY STORY
                  </span>
                  <span className="font-serif text-2xl italic text-[#d5e2d7]">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </div>

                <h3 className="mt-7 text-xl font-semibold leading-snug transition group-hover:text-[#3f6b5a]">
                  {story.title}
                </h3>

                <p className="mt-4 flex-1 text-sm leading-7 text-[#718078]">
                  {story.excerpt}
                </p>

                <div className="mt-7 border-t border-[#edf0eb] pt-5">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-[#3f5148]">
                        {story.authorDisplayName}
                      </p>
                      <p className="mt-1 text-xs text-[#98a39c]">
                        {story.publishedAt
                          ? new Date(story.publishedAt).toLocaleDateString(
                              "en-US",
                              { month: "long", day: "numeric", year: "numeric" }
                            )
                          : "Community member"}
                      </p>
                    </div>

                    <Link
                      href={`/personal-stories/${story.slug}`}
                      aria-label={`Read ${story.title}`}
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#eaf2ec] text-lg text-[#3f6b5a] transition group-hover:bg-[#1f3d34] group-hover:text-white"
                    >
                      ↗
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="px-5 pb-20 sm:px-8">
        <div className="mx-auto max-w-7xl overflow-hidden rounded-[2rem] bg-[#1f3d34] px-7 py-12 text-center text-white sm:px-12 sm:py-16">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#b9d7c2]">
            Your voice matters
          </p>
          <WebsiteHeading id="stories-invite" fallback="Someone might need to hear your story." as="h2" className="mx-auto mt-4 max-w-2xl text-3xl font-semibold leading-tight sm:text-4xl" />
          <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-white/65">
            Share your experience with our community. Every submission is
            reviewed before it appears publicly.
          </p>
          <Link
            href="/write-a-story"
            className="mt-8 inline-flex rounded-full bg-[#e8b88a] px-7 py-4 text-sm font-bold text-[#1f3d34] transition hover:bg-[#f0cda9]"
          >
            Submit your story
          </Link>
        </div>
      </section>

    </main>
  );
}

export default function PersonalStoriesPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-[#f7f5ef] px-6 py-24 text-center text-[#5d6d66]">
          Loading stories...
        </main>
      }
    >
      <PersonalStoriesContent />
    </Suspense>
  );
}

