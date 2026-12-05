"use client";

import { useEffect, useState } from "react";
import WebsiteHeading from "@/components/site/WebsiteHeading";
import Link from "next/link";

type PersonalStory = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  authorDisplayName: string;
  publishedAt: string | null;
};

type StoriesResponse = {
  success: boolean;
  stories?: PersonalStory[];
  message?: string;
};

function formatDate(value: string | null): string {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

function ArrowIcon({ size = 15 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <line x1="5" y1="12" x2="19" y2="12" />
      <polyline points="13 6 19 12 13 18" />
    </svg>
  );
}

function LeafIcon() {
  return (
    <svg
      width="23"
      height="23"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M20 4c-9 0-15 4.5-15 11 0 2 .6 3.6 1.6 4.7C8 20.2 9.6 20.6 11 20.6 17 20.6 20 15 20 4z" />
      <path d="M5.5 20C8 14 12 10.5 16 8.5" />
    </svg>
  );
}

export default function HomePersonalStories() {
  const [stories, setStories] = useState<PersonalStory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [visibleStoriesCount, setVisibleStoriesCount] = useState(6);

  useEffect(() => {
    let active = true;

    async function loadStories() {
      try {
        const response = await fetch("/api/public/personal-stories/home", {
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error("Could not load personal stories.");
        }

        const result = (await response.json()) as StoriesResponse;

        if (!result.success || !Array.isArray(result.stories)) {
          throw new Error(result.message || "Invalid stories response.");
        }

        if (active) {
          setStories(
            result.stories.filter(
              (story) => Boolean(story.title && story.slug)
            )
          );
        }
      } catch (err) {
        console.error("Homepage personal stories error:", err);

        if (active) {
          setError(true);
          setStories([]);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadStories();

    return () => {
      active = false;
    };
  }, []);

  return (
    <section id="stories" className="bg-[var(--bg)] py-24">
      <div className="mx-auto max-w-[1240px] px-4">
        <div className="mx-auto mb-12 max-w-[780px] text-center">
          <span className="inline-block rounded-full border border-[#6f9a86]/40 bg-white px-4 py-1.5 text-[12px] font-bold uppercase tracking-[0.2em] text-[#3f6b5a]">
            Real Voices
          </span>

          <WebsiteHeading id="home-stories" fallback="Stories of Hope" as="h2" className="mt-5 font-serif text-[40px] font-bold leading-[1.15] text-[#1f3d34] md:text-[46px]" />

          <div className="mx-auto mt-5 h-1 w-14 rounded-full bg-[#e8b88a]" />

          <p className="mt-5 text-[17px] leading-relaxed text-[#5d6d66]">
            Real experiences, honest reflections and inspiring journeys shared
            by our community. Your story might be exactly what someone needs to
            read today.
          </p>
        </div>

        {loading ? (
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="animate-pulse rounded-[28px] border border-[#dfe7e1] bg-white p-7"
              >
                <div className="h-12 w-12 rounded-2xl bg-[#eaf2ec]" />
                <div className="mt-6 h-5 w-3/4 rounded bg-[#eaf2ec]" />
                <div className="mt-4 h-3 w-full rounded bg-[#eef2ed]" />
                <div className="mt-2 h-3 w-5/6 rounded bg-[#eef2ed]" />
                <div className="mt-8 h-4 w-28 rounded bg-[#eaf2ec]" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="rounded-[28px] border border-[#dfe7e1] bg-white px-6 py-12 text-center">
            <h3 className="font-serif text-2xl font-bold text-[#1f3d34]">
              Stories Could Not Be Loaded
            </h3>
            <p className="mt-3 text-sm text-[#5d6d66]">
              Please refresh the page and try again.
            </p>
          </div>
        ) : stories.length > 0 ? (
          <>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {stories.slice(0, visibleStoriesCount).map((story, index) => (
              <article
                key={story.id}
                className="group flex flex-col rounded-[20px] border border-[#dfe7e1] bg-white p-4 shadow-[0_10px_28px_-18px_rgba(31,61,52,0.25)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_20px_38px_-18px_rgba(31,61,52,0.35)]"
              >
                <div
                  className="flex h-11 w-11 items-center justify-center rounded-xl text-[#3f6b5a]"
                  style={{
                    background:
                      index % 2 === 0
                        ? "linear-gradient(135deg, #eaf2ec, #cfe5d6)"
                        : "linear-gradient(135deg, #f6dcc1, #e8b88a)",
                  }}
                >
                  <LeafIcon />
                </div>

                <div className="mt-4 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.14em] text-[#6f9a86]">
                  <span>Community Story</span>
                  {story.publishedAt && (
                    <>
                      <span className="text-[#b9825a]">&bull;</span>
                      <span>{formatDate(story.publishedAt)}</span>
                    </>
                  )}
                </div>

                <h3 className="mt-2 font-serif text-[18px] font-bold leading-snug text-[#1f3d34]">
                  <Link
                    href={`/personal-stories/${encodeURIComponent(story.slug)}`}
                    className="bg-gradient-to-r from-[#b9825a] to-[#b9825a] bg-[length:0%_2px] bg-left-bottom bg-no-repeat pb-1 transition-[background-size] duration-500 group-hover:bg-[length:100%_2px]"
                  >
                    {story.title}
                  </Link>
                </h3>

                {story.excerpt && (
                  <p className="mt-3 line-clamp-3 text-[13px] leading-6 text-[#5d6d66]">
                    {story.excerpt}
                  </p>
                )}

                <div className="mt-auto flex items-center justify-between gap-3 border-t border-[#dfe7e1] pt-4">
                  <span className="text-[12px] font-semibold text-[#5d6d66]">
                    By {story.authorDisplayName || "Community Member"}
                  </span>

                  <Link
                    href={`/personal-stories/${encodeURIComponent(story.slug)}`}
                    aria-label={`Read ${story.title}`}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#b9825a]/50 text-[#b9825a] transition-all duration-300 hover:border-[#b9825a] hover:bg-[#b9825a] hover:text-white"
                  >
                    <ArrowIcon />
                  </Link>
                </div>
              </article>
            ))}
          </div>
          {visibleStoriesCount < stories.length && (
            <div className="mt-12 text-center">
              <button
                type="button"
                onClick={() => setVisibleStoriesCount((count) => count + 6)}
                className="group inline-flex items-center gap-4 rounded-full bg-gradient-to-b from-[#3f6b5a] to-[#1f3d34] py-2.5 pl-8 pr-2.5 text-[15px] font-semibold text-white shadow-[0_18px_32px_-16px_rgba(31,61,52,0.75)] ring-1 ring-inset ring-white/15 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_24px_38px_-16px_rgba(31,61,52,0.85)]"
              >
                Load More Stories
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15 transition-transform duration-300 group-hover:translate-y-0.5">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <line x1="12" y1="5" x2="12" y2="19" />
                    <polyline points="19 12 12 19 5 12" />
                  </svg>
                </span>
              </button>
            </div>
          )}
          </>
        ) : (
          <div className="rounded-[28px] border border-[#dfe7e1] bg-white px-6 py-14 text-center shadow-[0_14px_34px_-24px_rgba(31,61,52,0.25)]">
            <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#eaf2ec] text-[#3f6b5a]">
              <LeafIcon />
            </span>

            <h3 className="mt-5 font-serif text-[27px] font-bold text-[#1f3d34]">
              The First Story Starts With You
            </h3>

            <p className="mx-auto mt-3 max-w-[520px] text-[15px] leading-relaxed text-[#5d6d66]">
              Our community stories will appear here after they are reviewed
              and approved. You can be the first to share your experience.
            </p>
          </div>
        )}

        <div className="mt-12 flex flex-wrap justify-center gap-4">
          

          <Link
            href="/write-a-story"
            className="group inline-flex items-center gap-4 rounded-full border border-[#3f6b5a]/30 bg-white py-2.5 pl-8 pr-2.5 text-[15px] font-semibold text-[#1f3d34] shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#eaf2ec]"
          >
            Share Your Story
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#eaf2ec] text-[#3f6b5a]">
              <ArrowIcon />
            </span>
          </Link>
        </div>
      </div>
    </section>
  );
}



