"use client";

import { useState } from "react";
import Link from "next/link";

const navLinks = [
  { label: "Anxiety", href: "/categories/anxiety" },
  { label: "Symptoms", href: "/categories/symptoms" },
  { label: "Treatments", href: "/categories/treatments" },
  { label: "Therapy", href: "/categories/therapy" },
  { label: "About Us", href: "/about" },
  { label: "Contact Us", href: "/contact" },
];

function ArrowIcon({ size = 16 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <line x1="5" y1="12" x2="19" y2="12" />
      <polyline points="13 6 19 12 13 18" />
    </svg>
  );
}

export default function HomeNavbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-[#dfe7e1]/80 bg-[#fbfaf6]/95 shadow-none backdrop-blur-none">
      <div className="mx-auto flex min-h-[82px] max-w-[1380px] items-center justify-between gap-5 px-5 py-3 lg:px-10">
        <Link href="/" className="group flex shrink-0 items-center gap-3">
          <img
            src="/header-gemini-logo.jpeg"
            alt="OWN YOUR MIND"
            className="h-12 w-12 rounded-full object-cover"
          />
          <span className="flex translate-y-1 flex-col">
            <span className="brand-wordmark">OWN YOUR MIND</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1.5 lg:flex">
          {navLinks.map((l) => (
            <Link
              key={l.label}
              href={l.href}
              className={l.label === "Contact Us"
                ? "whitespace-nowrap rounded-full bg-[#1f3b32] px-5 py-2 text-[13px] font-semibold tracking-[0.01em] text-[#ffffff] transition-colors duration-300 hover:bg-[#152c25] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C66A32] focus-visible:ring-offset-2"
                : "group relative rounded-full border border-transparent px-3 py-2.5 text-[13px] font-semibold tracking-[0.01em] text-[#40564b] transition-all duration-300 hover:border-[#dfe7e1] hover:bg-white hover:text-[#1f3d34] hover:shadow-[0_5px_16px_-12px_rgba(31,61,52,0.45)] xl:px-3.5"}
            >
              {l.label}
              <span className="absolute bottom-1 left-1/2 h-[2px] w-0 -translate-x-1/2 rounded-full bg-gradient-to-r from-[#b9825a] to-[#e8b88a] transition-all duration-300 group-hover:w-1/2" />
            </Link>
          ))}
        </nav>

        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          className="flex h-11 w-11 items-center justify-center rounded-full border border-[#dfe7e1] bg-white text-[#1f3d34] transition-all hover:border-[#b9825a]/60 hover:bg-[#eaf2ec] lg:hidden"
        >
          {open ? (
            <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          ) : (
            <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <line x1="3" y1="6" x2="21" y2="6" />
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="18" x2="21" y2="18" />
            </svg>
          )}
        </button>
      </div>

      {open && (
        <div className="border-t border-[#dfe7e1] bg-[#fbfaf6] px-5 pb-5 pt-3 shadow-lg lg:hidden">
          <nav className="mx-auto max-w-[1380px] space-y-1">
            {navLinks.map((l) => (
              <Link
                key={l.label}
                href={l.href}
                onClick={() => setOpen(false)}
                className={l.label === "Contact Us"
                  ? "flex items-center justify-between whitespace-nowrap rounded-full bg-[#1f3b32] px-5 py-3.5 text-[14px] font-semibold text-[#ffffff] transition-colors duration-300 hover:bg-[#152c25]"
                  : "flex items-center justify-between rounded-xl px-4 py-3.5 text-[14px] font-semibold text-[#40564b] transition-all hover:bg-white hover:text-[#1f3d34]"}
              >
                {l.label}
                <ArrowIcon size={14} />
              </Link>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
