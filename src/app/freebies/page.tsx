import NextImage from "next/image";
import { connection } from "next/server";
import Link from "next/link";
import SiteHeader from "@/components/site/SiteHeader";
import { getPublishedFreebies } from "@/lib/public-freebies";

function formatSize(bytes: number) {
  if (!bytes) return "PDF resource";
  return bytes < 1024 * 1024
    ? `${(bytes / 1024).toFixed(0)} KB PDF`
    : `${(bytes / (1024 * 1024)).toFixed(1)} MB PDF`;
}

export const instant = false;

export default async function FreebiesPage() {
  await connection();
  const freebies = await getPublishedFreebies();

  return (
    <main className="min-h-screen bg-[#f8f8f3] text-[#243b30]">
      <SiteHeader active="freebies" />
      <section className="relative overflow-hidden bg-[#1c3b30] px-5 py-20 text-center text-white sm:py-28">
        <div className="pointer-events-none absolute -left-20 -top-24 h-72 w-72 rounded-full bg-[#c8a879]/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -right-16 h-80 w-80 rounded-full bg-[#83a58b]/20 blur-3xl" />

        <div className="relative mx-auto max-w-3xl">
          <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#e5c49a]">
            OWN YOUR MIND · RESOURCE LIBRARY
          </p>
          <h1 className="mt-5 font-serif text-4xl font-bold leading-tight sm:text-6xl">
            Free Tools for a <span className="text-[#e7c79e]">Better You.</span>
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-white/70 sm:text-base">
            Explore thoughtfully created journals, worksheets and resources to support your personal growth.
          </p>
          <div className="mx-auto mt-8 h-px w-36 bg-gradient-to-r from-transparent via-[#e5c49a] to-transparent" />
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-20">
        <div className="mb-9 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#a17b55]">Explore & Download</p>
            <h2 className="mt-2 font-serif text-3xl font-bold text-[#294638]">The Freebies Collection</h2>
          </div>
          <p className="text-sm text-[#89958c]">{freebies.length} {freebies.length === 1 ? "resource" : "resources"} available</p>
        </div>

        {freebies.length === 0 ? (
          <div className="rounded-[28px] border border-[#e5e9e1] bg-white px-6 py-20 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#edf4ee] text-2xl text-[#547663]">✦</div>
            <h3 className="mt-5 font-serif text-2xl font-bold text-[#294638]">Something valuable is on its way.</h3>
            <p className="mt-2 text-sm text-[#89958c]">New free resources will appear here soon. Please check back later.</p>
          </div>
        ) : (
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {freebies.map((item) => (
              <article
                key={item.id}
                className="group overflow-hidden rounded-[26px] border border-[#e4e9e1] bg-white shadow-[0_12px_40px_-32px_rgba(31,61,52,0.5)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_22px_50px_-30px_rgba(31,61,52,0.35)]"
              >
                <div className="relative overflow-hidden bg-[#edf2eb]">
                  <NextImage
                    src={item.coverImageUrl} width={960} height={672} unoptimized
                    alt={item.title}
                    className="h-56 w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                  />
                  <span className="absolute left-4 top-4 rounded-full border border-white/50 bg-white/90 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[#42634f] backdrop-blur">
                    {item.category}
                  </span>
                </div>

                <div className="p-6">
                  <h3 className="font-serif text-xl font-bold leading-snug text-[#294638]">{item.title}</h3>
                  <p className="mt-3 line-clamp-3 min-h-[72px] text-sm leading-6 text-[#849087]">
                    {item.description}
                  </p>

                  <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#edf0eb] pt-4">
                    <span className="text-[11px] font-medium text-[#9aa49d]">{formatSize(item.fileSize)}</span>
                    <a
                      href={`/api/freebies/${encodeURIComponent(item.id)}/download`}
                      download
                      className="inline-flex items-center gap-2 rounded-full bg-[#24483a] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#315d49]"
                    >
                      Download PDF
                      <span aria-hidden="true">↓</span>
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <footer className="border-t border-[#e5e9e1] bg-white px-5 py-8 text-center">
        <p className="font-serif text-sm font-bold tracking-[0.16em] text-[#355846]">OWN YOUR MIND.</p>
        <p className="mt-2 text-xs text-[#9aa49d]">Thoughtful resources for your personal growth.</p>
        <Link href="/" className="mt-4 inline-block text-xs font-semibold text-[#547663] hover:text-[#1f3d34]">
          Back to Home
        </Link>
      </footer>
    </main>
  );
}


