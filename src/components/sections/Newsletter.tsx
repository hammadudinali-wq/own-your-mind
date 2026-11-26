
import Link from "next/link";

export default function Newsletter() {
  return (
    <section className="mx-auto max-w-[1320px] px-5 py-20 lg:px-8">
      <div className="relative overflow-hidden rounded-2xl bg-blue-700 px-6 py-16 text-center sm:px-12">
        <div className="absolute -right-20 -top-32 h-72 w-72 rounded-full border-[35px] border-white/5" />
        <div className="absolute -bottom-40 -left-20 h-72 w-72 rounded-full border-[35px] border-white/5" />

        <div className="relative mx-auto max-w-2xl">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-blue-200">
            Stay Inspired
          </span>

          <h2 className="mt-4 text-3xl font-extrabold text-white sm:text-4xl">
            Ideas Worth Reading. Delivered.
          </h2>

          <p className="mx-auto mt-4 max-w-lg text-sm leading-7 text-blue-100">
            Discover fresh perspectives, useful knowledge and inspiring
            stories from our latest articles.
          </p>

          <Link
            href="/blogs"
            className="mt-8 inline-flex items-center gap-3 rounded-lg bg-white px-7 py-4 text-xs font-bold text-blue-800 shadow-lg transition hover:-translate-y-1 hover:bg-blue-50"
          >
            Explore Latest Articles →
          </Link>
        </div>
      </div>
    </section>
  );
}
