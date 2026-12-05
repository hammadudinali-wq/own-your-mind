import WebsiteHeading from "@/components/site/WebsiteHeading";

import Link from "next/link";
import { categories } from "@/lib/blog-data";

export default function Categories() {
  return (
    <section id="categories" className="mx-auto max-w-[1320px] px-5 py-20 lg:px-8">
      <div className="mb-10">
        <span className="mb-3 inline-flex rounded-full border border-blue-100 bg-blue-50 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-blue-700">
          Explore Topics
        </span>

        <WebsiteHeading id="categories-browse" fallback="Browse By Categories" as="h2" className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl" />

        <p className="mt-3 max-w-xl text-sm leading-7 text-slate-500">
          Find the topics that matter to you and discover ideas worth exploring.
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((category) => (
          <Link
            key={category.name}
            href={`/categories?name=${encodeURIComponent(category.name)}`}
            className="group flex items-center gap-5 rounded-xl border border-slate-200 bg-white p-6 transition hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg hover:shadow-blue-100/60"
          >
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-2xl font-bold text-blue-700 transition group-hover:bg-blue-700 group-hover:text-white">
              {category.icon}
            </div>

            <div className="flex-1">
              <h3 className="font-bold text-slate-900 transition group-hover:text-blue-700">
                {category.name}
              </h3>

              <p className="mt-1 text-xs text-slate-500">
                {category.description}
              </p>
            </div>

            <span className="text-lg text-slate-400 transition group-hover:translate-x-1 group-hover:text-blue-700">
              ↗
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}

