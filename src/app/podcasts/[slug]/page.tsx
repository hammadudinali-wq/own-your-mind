import WebsiteHeading from "@/components/site/WebsiteHeading";
import { connection } from "next/server";

import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getPublishedPodcastBySlug } from "@/lib/podcasts";

export const instant = false;

type PageProps = {
  params: Promise<{ slug: string }>;
};

function formatDate(value: unknown) {
  if (!value) return "";

  const date = new Date(value as string);

  if (Number.isNaN(date.getTime())) return "";

  return new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

function getYouTubeEmbedUrl(url: string): string | null {
  try {
    const parsed = new URL(url);
    const hostname = parsed.hostname.replace(/^www\./, "");

    let videoId = "";

    if (hostname === "youtu.be") {
      videoId = parsed.pathname.split("/").filter(Boolean)[0] || "";
    } else if (
      hostname === "youtube.com" ||
      hostname === "m.youtube.com" ||
      hostname === "youtube-nocookie.com"
    ) {
      if (parsed.pathname === "/watch") {
        videoId = parsed.searchParams.get("v") || "";
      } else {
        const parts = parsed.pathname.split("/").filter(Boolean);

        if (
          ["embed", "shorts", "live", "v"].includes(parts[0] || "")
        ) {
          videoId = parts[1] || "";
        }
      }
    }

    if (!/^[a-zA-Z0-9_-]{11}$/.test(videoId)) {
      return null;
    }

    return `https://www.youtube-nocookie.com/embed/${videoId}`;
  } catch {
    return null;
  }
}

export default async function PodcastDetailPage({ params }: PageProps) {
  const { slug } = await params;
  await connection();

  const podcast = await getPublishedPodcastBySlug(slug);

  if (!podcast) notFound();

  const audioUrl = podcast.audioUrl.trim();

  const youtubeEmbedUrl =
    podcast.audioType === "external"
      ? getYouTubeEmbedUrl(audioUrl)
      : null;

  const isDirectAudio = Boolean(audioUrl) && !youtubeEmbedUrl;

  return (
    <main className="min-h-screen bg-[#f7f6f1] text-[#183b32]">
      <section className="mx-auto max-w-5xl px-5 py-12 sm:px-8 sm:py-20">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#54766a] transition hover:text-[#183b32]"
        >
          <span aria-hidden="true">←</span>
          Back to OWN YOUR MIND
        </Link>

        <div className="mt-10 grid gap-10 md:grid-cols-[0.9fr_1.1fr] md:items-center">
          <div className="relative aspect-square overflow-hidden rounded-[2rem] bg-[#e4e8df] shadow-xl">
            {podcast.coverImageUrl ? (
              <Image
                src={podcast.coverImageUrl}
                alt={podcast.title}
                fill
                priority
                sizes="(max-width: 768px) 100vw, 40vw"
                className="object-cover"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-7xl">
                ðŸŽ™ï¸
              </div>
            )}
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-full bg-[#dfe9df] px-4 py-2 text-xs font-bold uppercase tracking-[0.18em] text-[#315c4c]">
                Podcast
              </span>

              {podcast.category && (
                <span className="text-sm font-medium text-[#71847a]">
                  {podcast.category}
                </span>
              )}
            </div>

            {podcast.episodeNumber != null && (
              <p className="mt-6 text-sm font-bold uppercase tracking-[0.2em] text-[#8b9b8e]">
                Episode {podcast.episodeNumber}
              </p>
            )}

            <h1 className="mt-4 text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
              {podcast.title}
            </h1>

            {podcast.releaseDate && (
              <p className="mt-5 text-sm text-[#71847a]">
                {formatDate(podcast.releaseDate)}
              </p>
            )}

            {podcast.description && (
              <p className="mt-7 whitespace-pre-line text-base leading-8 text-[#64766c]">
                {podcast.description}
              </p>
            )}
          </div>
        </div>

        {youtubeEmbedUrl && (
          <section className="mt-12">
            <WebsiteHeading id="podcasts-watch" fallback="Watch this episode" as="h2" className="mb-4 text-xl font-bold text-[#244f40]" />

            <div className="overflow-hidden rounded-3xl border border-[#dce4da] bg-black shadow-xl">
              <div className="aspect-video">
                <iframe
                  src={youtubeEmbedUrl}
                  title={podcast.title}
                  className="h-full w-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allowFullScreen
                />
              </div>
            </div>
          </section>
        )}

        {isDirectAudio && (
          <section className="mt-12 rounded-3xl border border-[#dce4da] bg-white p-6 shadow-sm sm:p-8">
            <WebsiteHeading id="podcasts-listen" fallback="Listen to this episode" as="h2" className="mb-4 text-xl font-bold text-[#315c4c]" />

            <audio
              controls
              preload="metadata"
              className="w-full"
              src={audioUrl}
            >
              Your browser does not support audio playback.
            </audio>

            <p className="mt-3 text-xs leading-5 text-[#87958a]">
              If playback does not start, the audio hosting link may be
              unavailable or may not provide a direct audio file.
            </p>
          </section>
        )}

        {!audioUrl && (
          <div className="mt-12 rounded-2xl border border-[#dce4da] bg-white p-6 text-sm text-[#71847a]">
            Audio or video for this episode is not available yet.
          </div>
        )}

        <Link
          href="/"
          className="mt-10 inline-flex rounded-full bg-[#244f40] px-7 py-3.5 text-sm font-bold text-white transition hover:bg-[#183b32]"
        >
          Explore more episodes
        </Link>
      </section>
    </main>
  );
}

