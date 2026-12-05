
import Link from "next/link";
import type { Blog } from "@/lib/blog-data";

export default function BlogCard({ blog }: { blog: Blog }) {
  return (
    <article className="group overflow-hidden rounded-xl border border-slate-200 bg-white transition duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-xl hover:shadow-slate-200/60">
      <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#E9F0EA]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={blog.image}
          alt={blog.title}
          loading="lazy"
          className="h-full w-full object-contain"
        />

        <span className="absolute left-4 top-4 rounded-full border border-white/70 bg-white/90 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[#3f6b5a] shadow-sm backdrop-blur-sm">
          {blog.category}
        </span>
      </div>
<div className="p-6">
        <div className="flex flex-wrap items-center gap-2 text-[10px] text-slate-400">
          <span>◷</span>
          <span>{blog.date}</span>
          <span>•</span>
          <span>{blog.readTime}</span>
        </div>

        <h3 className="mt-4 min-h-[56px] text-base font-bold leading-7 text-slate-900 transition group-hover:text-blue-700">
          {blog.title}
        </h3>

        <p className="mt-3 line-clamp-2 text-xs leading-6 text-slate-500">
          {blog.description}
        </p>

        <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
          <span className="text-[11px] font-semibold text-slate-500">
            By {blog.author}
          </span>

          <Link
            href={`/post/${blog.id}`}
            className="text-[11px] font-bold text-blue-700 transition hover:text-blue-900"
          >
            Read More 
          </Link>
        </div>
      </div>
    </article>
  );
}

