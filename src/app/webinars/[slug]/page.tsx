import NextImage from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPublishedWebinarBySlug } from "@/lib/webinars";

export const instant = false;

type PageProps = {
  params: Promise<{ slug: string }>;
};

function getYouTubeEmbedUrl(value: string) {
  try {
    const url = new URL(value);
    let videoId = "";

    if (url.hostname.includes("youtu.be")) {
      videoId = url.pathname.slice(1);
    } else if (url.hostname.includes("youtube.com")) {
      videoId =
        url.searchParams.get("v") ||
        url.pathname.match(/\/(?:embed|shorts|live|v)\/([^/?]+)/)?.[1] ||
        "";
    }

    return videoId
      ? `https://www.youtube-nocookie.com/embed/${videoId}`
      : null;
  } catch {
    return null;
  }
}

function formatDate(value: string) {
  if (!value) return "Date to be announced";

  return new Date(`${value}T00:00:00`).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

export default async function WebinarDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const webinar = await getPublishedWebinarBySlug(slug);

  if (!webinar) notFound();

  const youtubeEmbed =
    webinar.platform === "youtube"
      ? getYouTubeEmbedUrl(webinar.eventUrl)
      : null;

  return (
    <main className="min-h-screen bg-[#f7f7f1] text-[#26392e]">
      <div className="mx-auto max-w-5xl px-5 py-12 sm:px-8">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#647a67] transition hover:text-[#304d3a]"
        >
          <span aria-hidden="true">←</span> Back to home
        </Link>

        <article className="mt-8 overflow-hidden rounded-3xl border border-[#e5e9df] bg-white shadow-sm">
          {webinar.coverImageUrl && (
            <div className="aspect-[16/8] w-full overflow-hidden bg-[#e9eee5]">
              <NextImage
                src={webinar.coverImageUrl} width={1600} height={800} unoptimized
                alt={webinar.title}
                className="h-full w-full object-cover"
              />
            </div>
          )}

          <div className="p-6 sm:p-10">
            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-full bg-[#edf2eb] px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-[#526b55]">
                {webinar.category}
              </span>

              <span className="text-sm text-[#879287]">
                {formatDate(webinar.webinarDate)}
              </span>
            </div>

            <h1 className="mt-5 text-3xl font-semibold leading-tight tracking-tight sm:text-5xl">
              {webinar.title}
            </h1>

            <p className="mt-4 text-sm font-medium text-[#718174]">
              Presented by {webinar.speaker}
            </p>

            <div className="my-8 h-px bg-[#e9ede5]" />

            <div className="whitespace-pre-wrap text-base leading-8 text-[#657368]">
              {webinar.description}
            </div>

            <section className="mt-10">
              {youtubeEmbed ? (
                <div className="aspect-video overflow-hidden rounded-2xl bg-[#17251b]">
                  <iframe
                    src={youtubeEmbed}
                    title={webinar.title}
                    className="h-full w-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                    referrerPolicy="strict-origin-when-cross-origin"
                  />
                </div>
              ) : (
                <a
                  href={webinar.eventUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-3 rounded-xl bg-[#304d3a] px-7 py-4 text-sm font-semibold text-white transition hover:bg-[#243d2d]"
                >
                  {webinar.platform === "zoom"
                    ? "Join Webinar on Zoom"
                    : "Open Webinar"}
                  <span aria-hidden="true">↗</span>
                </a>
              )}
            </section>
          </div>
        </article>

        <div className="mt-8 text-center">
          <Link
            href="/"
            className="text-sm font-semibold text-[#647a67] hover:text-[#304d3a]"
          >
            Explore more from OWN YOUR MIND
          </Link>
        </div>
      </div>
    </main>
  );
}