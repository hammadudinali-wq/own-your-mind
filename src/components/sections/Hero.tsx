
import Image from "next/image";
import Link from "next/link";

export default function Hero() {
  return (
    <section className="w-full">
      <article className="group">
        <Link
          href="/blogs"
          className="relative block aspect-[16/10] w-full overflow-hidden bg-gray-200 sm:aspect-[16/9] lg:aspect-[16/10]"
        >
          <Image
            src="/images/hero-1.jpg"
            alt="Featured business story"
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 65vw"
            className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
          />

          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />

          <div className="absolute bottom-0 left-0 p-5 text-white sm:p-8 lg:p-10">
            <span className="mb-4 inline-block bg-blue-700 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[2px]">
              Building a Business
            </span>

            <h2 className="max-w-[700px] font-serif text-3xl font-black leading-[1.08] tracking-tight sm:text-4xl lg:text-5xl">
              The Future of Business Is Being Built by People Who Think Differently
            </h2>

            <p className="mt-4 hidden max-w-xl text-sm leading-7 text-gray-200 sm:block">
              Discover the ideas, strategies and innovations shaping the next
              generation of businesses and entrepreneurs.
            </p>

            <div className="mt-5 flex items-center gap-3 text-[11px] font-semibold uppercase tracking-wider text-gray-200">
              <span>Featured Story</span>
              <span className="h-1 w-1 rounded-full bg-blue-400" />
              <span>Business Insights</span>
            </div>
          </div>
        </Link>

        <div className="flex flex-col justify-between gap-4 border-b border-gray-200 py-5 sm:flex-row sm:items-center">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[2px] text-blue-700">
              Editor&apos;s Pick
            </p>
            <p className="mt-1 text-sm font-semibold text-gray-700">
              Ideas and insights for ambitious entrepreneurs.
            </p>
          </div>

          <Link
            href="/blogs"
            className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-black transition hover:text-blue-700"
          >
            Read the story
            <span className="text-lg">â†’</span>
          </Link>
        </div>
      </article>
    </section>
  );
}

