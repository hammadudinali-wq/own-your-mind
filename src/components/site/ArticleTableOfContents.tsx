"use client";

import { useEffect, useState } from "react";

type HeadingItem = {
  id: string;
  text: string;
  level: number;
};

export default function ArticleTableOfContents({
  headings,
}: {
  headings: HeadingItem[];
}) {
  const [activeId, setActiveId] = useState(headings[0]?.id ?? "");

  useEffect(() => {
    const sections = headings
      .map((item) => document.getElementById(item.id))
      .filter((section): section is HTMLElement => section !== null);

    if (!sections.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (a, b) =>
              a.boundingClientRect.top - b.boundingClientRect.top
          );

        if (visible.length > 0) {
          setActiveId(visible[0].target.id);
        }
      },
      {
        root: null,
        rootMargin: "-18% 0px -65% 0px",
        threshold: 0,
      }
    );

    sections.forEach((section) => observer.observe(section));

    return () => observer.disconnect();
  }, [headings]);

  if (!headings.length) return null;

  return (
    <>
      {/* Mobile TOC */}
      <details className="mb-8 rounded-3xl border border-[#104D45]/10 bg-white/70 p-0 lg:hidden">
        <summary className="flex cursor-pointer list-none items-center justify-between px-5 py-5 text-sm font-semibold text-[#104D45]">
          <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#F27D68]">
            On this page
          </span>
          <span className="text-xs font-medium text-[#173B32]/65">
            {headings.length} sections
          </span>
        </summary>

        <nav
          className="mt-2 space-y-3 border-t border-[#104D45]/10 px-5 py-5"
          aria-label="Article contents"
        >
          {headings.map((item, index) => {
            const active = activeId === item.id;

            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                aria-current={active ? "location" : undefined}
                className={`group flex gap-3 text-sm transition-colors duration-300 ${
                  active
                    ? "font-semibold text-[#104D45]"
                    : "text-[#173B32]/75 hover:text-[#104D45]"
                }`}
              >
                <span
                  className={`font-mono text-[10px] transition-colors duration-300 ${
                    active ? "text-[#F27D68]" : "text-[#6BAF98]"
                  }`}
                >
                  {String(index + 1).padStart(2, "0")}
                </span>

                <span className="relative pb-1">
                  {item.text}
                  <span
                    className={`absolute bottom-0 left-0 h-[2px] w-full origin-left rounded-full bg-gradient-to-r from-[#b9825a] to-[#e8b88a] transition-transform duration-500 ease-out ${
                      active ? "scale-x-100" : "scale-x-0"
                    }`}
                  />
                </span>
              </a>
            );
          })}
        </nav>
      </details>

      {/* Desktop: same structure and styling as Privacy Policy */}
      <aside className="sticky top-28 hidden h-fit self-start rounded-3xl border border-[#104D45]/10 bg-white/70 p-6 lg:block">
        <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#F27D68]">
          On this page
        </p>

        <nav className="mt-5 space-y-3" aria-label="Article contents">
          {headings.map((item, index) => {
            const active = activeId === item.id;

            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                aria-current={active ? "location" : undefined}
                className={`group flex gap-3 text-sm transition-colors duration-300 ${
                  active
                    ? "font-semibold text-[#104D45]"
                    : "text-[#173B32]/75 hover:text-[#104D45]"
                }`}
              >
                <span
                  className={`font-mono text-[10px] transition-colors duration-300 ${
                    active ? "text-[#F27D68]" : "text-[#6BAF98]"
                  }`}
                >
                  {String(index + 1).padStart(2, "0")}
                </span>

                <span className="relative pb-1">
                  {item.text}
                  <span
                    className={`absolute bottom-0 left-0 h-[2px] w-full origin-left rounded-full bg-gradient-to-r from-[#b9825a] to-[#e8b88a] transition-transform duration-500 ease-out ${
                      active ? "scale-x-100" : "scale-x-0"
                    }`}
                  />
                </span>
              </a>
            );
          })}
        </nav>
      </aside>
    </>
  );
}