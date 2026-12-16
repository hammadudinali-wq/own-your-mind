"use client";

import {
  useEffect,
  useRef,
  useState,
  type MouseEvent,
} from "react";

type HeadingItem = {
  id: string;
  text: string;
  level: number;
};

function getStickyHeaderOffset() {
  const headers = Array.from(
    document.querySelectorAll<HTMLElement>(
      "header, [data-site-header], [data-sticky-header]"
    )
  );

  const stickyHeader = headers.find((element) => {
    const position = window.getComputedStyle(element).position;
    return position === "sticky" || position === "fixed";
  });

  if (!stickyHeader) return 96;

  return Math.max(
    80,
    Math.min(stickyHeader.getBoundingClientRect().bottom + 16, 180)
  );
}

function createHeadingId(text: string, index: number) {
  const slug = text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

  const base = `article-section-${slug || "heading"}-${index + 1}`;

  let candidate = base;
  let suffix = 2;

  while (document.getElementById(candidate)) {
    candidate = `${base}-${suffix++}`;
  }

  return candidate;
}

export default function ArticleTableOfContents({
  headings,
}: {
  headings: HeadingItem[];
}) {
  const [domHeadings, setDomHeadings] = useState<HeadingItem[]>([]);
  const [activeId, setActiveId] = useState(headings[0]?.id ?? "");

  const desktopTocRef = useRef<HTMLElement | null>(null);

  // Detect every actual heading inside the article.
  // Re-run detection whenever article content changes.
  useEffect(() => {
    const article = document.querySelector<HTMLElement>(
      "article.article-content"
    );

    if (!article) return;

    let frame = 0;

    const collectHeadings = () => {
      const elements = Array.from(
        article.querySelectorAll<HTMLElement>(
          "h1, h2, h3, h4, h5, h6"
        )
      );

      const collected: HeadingItem[] = [];

      elements.forEach((element, index) => {
        const text = (
          element.innerText ||
          element.textContent ||
          ""
        )
          .replace(/\s+/g, " ")
          .trim();

        if (!text) return;

        if (!element.id) {
          element.id = createHeadingId(text, index);
        }

        const level = Number(element.tagName.substring(1));

        collected.push({
          id: element.id,
          text,
          level: Number.isFinite(level) ? level : 2,
        });
      });

      setDomHeadings((previous) => {
        const unchanged =
          previous.length === collected.length &&
          previous.every(
            (item, index) =>
              item.id === collected[index]?.id &&
              item.text === collected[index]?.text &&
              item.level === collected[index]?.level
          );

        return unchanged ? previous : collected;
      });
    };

    const scheduleCollection = () => {
      if (frame) cancelAnimationFrame(frame);

      frame = requestAnimationFrame(collectHeadings);
    };

    collectHeadings();

    const observer = new MutationObserver(scheduleCollection);

    observer.observe(article, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ["id"],
    });

    return () => {
      observer.disconnect();

      if (frame) cancelAnimationFrame(frame);
    };
  }, [headings]);

  // Use the actual rendered article headings.
  const tocHeadings =
    domHeadings.length > 0 ? domHeadings : headings;

  // Keep the active heading valid after content updates.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setActiveId((current) =>
      tocHeadings.some((item) => item.id === current)
        ? current
        : tocHeadings[0]?.id ?? ""
    );
  }, [tocHeadings]);

  // Track the heading currently being read.
  useEffect(() => {
    if (!tocHeadings.length) return;

    const sections = tocHeadings
      .map((item) => document.getElementById(item.id))
      .filter((section): section is HTMLElement => section !== null);

    if (!sections.length) return;

    let frame = 0;

    const updateActiveHeading = () => {
      const activationLine = Math.max(
        getStickyHeaderOffset() + 12,
        window.innerHeight - 120
      );

      let currentSection = sections[0];

      for (const section of sections) {
        if (section.getBoundingClientRect().top <= activationLine) {
          currentSection = section;
        } else {
          break;
        }
      }

      setActiveId((current) =>
        current === currentSection.id ? current : currentSection.id
      );
    };

    const scheduleUpdate = () => {
      if (frame) cancelAnimationFrame(frame);

      frame = requestAnimationFrame(updateActiveHeading);
    };

    window.addEventListener("scroll", scheduleUpdate, {
      passive: true,
    });

    window.addEventListener("resize", scheduleUpdate);

    updateActiveHeading();

    return () => {
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);

      if (frame) cancelAnimationFrame(frame);
    };
  }, [tocHeadings]);

  // Automatically scroll the desktop TOC to the active heading.
  useEffect(() => {
    const nav = desktopTocRef.current;

    if (!nav || !activeId) return;

    const activeLink = Array.from(
      nav.querySelectorAll<HTMLAnchorElement>("a[data-toc-id]")
    ).find((link) => link.dataset.tocId === activeId);

    if (!activeLink) return;

    const navRect = nav.getBoundingClientRect();
    const linkRect = activeLink.getBoundingClientRect();

    const targetScrollTop =
      nav.scrollTop +
      linkRect.top -
      navRect.top -
      (nav.clientHeight - activeLink.offsetHeight) / 2;

    const maxScrollTop = nav.scrollHeight - nav.clientHeight;

    const nextScrollTop = Math.max(
      0,
      Math.min(targetScrollTop, maxScrollTop)
    );

    if (Math.abs(nav.scrollTop - nextScrollTop) < 8) return;

    nav.scrollTo({
      top: nextScrollTop,
      behavior: "smooth",
    });
  }, [activeId, tocHeadings]);

  if (!tocHeadings.length) return null;

  const handleHeadingClick = (
    event: MouseEvent<HTMLAnchorElement>,
    id: string
  ) => {
    event.preventDefault();

    const target = document.getElementById(id);

    if (!target) return;

    const targetTop =
      window.scrollY +
      target.getBoundingClientRect().top -
      getStickyHeaderOffset() -
      12;

    window.history.replaceState(
      window.history.state,
      "",
      `#${encodeURIComponent(id)}`
    );

    setActiveId(id);

    window.scrollTo({
      top: Math.max(0, targetTop),
      behavior: "smooth",
    });
  };

  return (
    <>
      {/* Mobile TOC */}
      <details className="mb-8 rounded-3xl border border-[#104D45]/10 bg-white/70 p-0 lg:hidden">
        <summary className="flex cursor-pointer list-none items-center justify-between px-5 py-5 text-sm font-semibold text-[#104D45]">
          <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#F27D68]">
            On this page
          </span>
          <span className="text-xs font-medium text-[#173B32]/65">
            {tocHeadings.length} sections
          </span>
        </summary>

        <nav
          className="mt-2 space-y-3 border-t border-[#104D45]/10 px-5 py-5"
          aria-label="Article contents"
        >
          {tocHeadings.map((item, index) => {
            const active = activeId === item.id;

            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                aria-current={active ? "location" : undefined}
                onClick={(event) =>
                  handleHeadingClick(event, item.id)
                }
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

      {/* Desktop TOC */}
      <aside className="sticky top-28 hidden h-fit self-start rounded-3xl border border-[#104D45]/10 bg-white/70 p-6 lg:block">
        <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#F27D68]">
          On this page
        </p>

        <nav
          ref={desktopTocRef}
          className="toc-auto-scroll mt-5 max-h-[calc(100vh-16rem)] space-y-3 overflow-y-auto overscroll-contain"
          aria-label="Article contents"
        >
          {tocHeadings.map((item, index) => {
            const active = activeId === item.id;

            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                data-toc-id={item.id}
                aria-current={active ? "location" : undefined}
                onClick={(event) =>
                  handleHeadingClick(event, item.id)
                }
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