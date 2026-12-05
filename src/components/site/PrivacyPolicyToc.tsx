"use client";

import { useEffect, useState } from "react";

const items = [
  { number: "01", title: "Introduction", id: "section-01" },
  { number: "02", title: "Information We Collect", id: "section-02" },
  { number: "03", title: "How We Use Your Information", id: "section-03" },
  { number: "04", title: "Cookies and Similar Technologies", id: "section-04" },
  { number: "05", title: "Third-Party Services", id: "section-05" },
  { number: "06", title: "Data Security and Retention", id: "section-06" },
  { number: "07", title: "Your Choices", id: "section-07" },
  { number: "08", title: "Children's Privacy", id: "section-08" },
  { number: "09", title: "Changes to This Policy", id: "section-09" },
  { number: "10", title: "Contact Us", id: "contact" },
];

export default function PrivacyPolicyToc() {
  const [activeId, setActiveId] = useState("section-01");

  useEffect(() => {
    const sections = items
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
  }, []);

  return (
    <aside className="sticky top-28 h-fit self-start rounded-3xl border border-[#104D45]/10 bg-white/70 p-6">
      <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#F27D68]">
        On this page
      </p>

      <nav className="mt-5 space-y-3" aria-label="Privacy Policy contents">
        {items.map((item) => {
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
                {item.number}
              </span>

              <span className="relative pb-1">
                {item.title}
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
  );
}

