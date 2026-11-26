"use client";

import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import Link from "next/link";

const navLinks = [
  { label: "Home", href: "/", key: "home" },
  { label: "Blogs", href: "/blogs", key: "blogs" },
  { label: "Personal Stories", href: "/personal-stories", key: "stories" },
  { label: "Freebies", href: "/freebies", key: "freebies" },
  { label: "Quiz", href: "/#quizzes", key: "quiz" },
  { label: "Podcast", href: "/#podcasts", key: "podcast" },
];

function Svg({ children, size = 18 }: { children: ReactNode; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

function LeafLogo() {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M20 4c-9 0-15 4.5-15 11 0 2 .6 3.6 1.6 4.7C8 20.2 9.6 20.6 11 20.6 17 20.6 20 15 20 4z" />
      <path d="M5.5 20C8 14 12 10.5 16 8.5" />
    </svg>
  );
}

const ArrowIcon = ({ size = 14 }: { size?: number }) => (
  <Svg size={size}>
    <line x1="5" y1="12" x2="19" y2="12" />
    <polyline points="13 6 19 12 13 18" />
  </Svg>
);

type HeaderSiteSettings = {
  siteName: string;
  tagline: string;
};

export default function SiteHeader({ active }: { active?: string }) {
  const [open, setOpen] = useState(false);
  const [siteSettings, setSiteSettings] = useState<HeaderSiteSettings>({
    siteName: "OWN YOUR MIND",
    tagline: "Calm reads for restless minds",
  });

  useEffect(() => {
    let activeRequest = true;

    async function loadSiteSettings() {
      try {
        const response = await fetch("/api/public/settings", { cache: "no-store" });
        if (!response.ok) return;

        const result: {
          success?: boolean;
          settings?: Partial<HeaderSiteSettings>;
        } = await response.json();

        if (activeRequest && result.success && result.settings) {
          setSiteSettings({
            siteName: result.settings.siteName || "OWN YOUR MIND",
            tagline: result.settings.tagline || "Calm reads for restless minds",
          });
        }
      } catch (error) {
        console.error("Unable to load header settings:", error);
      }
    }

    void loadSiteSettings();

    return () => {
      activeRequest = false;
    };
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-[#e6e9df] bg-[#fcfaf6]/95 backdrop-blur">
      <div className="mx-auto flex max-w-[1240px] items-center justify-between px-4 py-3.5">
        <Link href="/" className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-full border border-[#cfe0d3] bg-[#eaf2ec] text-[#3f6b5a]">
            <LeafLogo />
          </span>

          <span className="flex flex-col leading-none">
            <span className="font-serif text-[22px] font-bold tracking-[0.1em] text-[#1f3d34]">
              {siteSettings.siteName}
            </span>
            <span className="mt-1.5 hidden text-[10px] font-semibold uppercase tracking-[0.28em] text-[#7a8c82] sm:block">
              {siteSettings.tagline}
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-7 lg:flex">
          {navLinks.map((l) => {
            const isActive = active === l.key;

            return (
              <Link
                key={l.label}
                href={l.href}
                className={`relative text-[14px] font-semibold transition-colors hover:text-[#1f3d34] ${
                  isActive
                    ? "text-[#1f3d34] after:absolute after:-bottom-1.5 after:left-0 after:h-0.5 after:w-full after:rounded-full after:bg-[#b9825a]"
                    : "text-[#3a4f45]"
                }`}
              >
                {l.label}
              </Link>
            );
          })}

          <div className="group relative">
            <button
              type="button"
              className="flex items-center gap-1.5 text-[14px] font-semibold text-[#3a4f45] transition-colors hover:text-[#1f3d34]"
            >
              More
              <Svg size={12}>
                <polyline points="6 9 12 15 18 9" />
              </Svg>
            </button>

            <div className="invisible absolute right-0 top-full w-[180px] rounded-2xl bg-white py-2 opacity-0 shadow-xl transition-all group-hover:visible group-hover:opacity-100">
              <Link
                href="/about"
                className="block px-5 py-2.5 text-[14px] font-medium text-[#22312c] hover:bg-[#eaf2ec]"
              >
                About Us
              </Link>

              <Link
                href="/contact"
                className="block px-5 py-2.5 text-[14px] font-medium text-[#22312c] hover:bg-[#eaf2ec]"
              >
                Contact us
              </Link>
            </div>
          </div>

          <Link
            href="/write-a-story"
            className="inline-flex items-center gap-3 rounded-full bg-gradient-to-b from-[#3f6b5a] to-[#1f3d34] py-2 pl-5 pr-2 text-[13px] font-bold text-white shadow-[0_14px_26px_-14px_rgba(31,61,52,0.8)] ring-1 ring-inset ring-white/15 transition-all hover:-translate-y-0.5"
          >
            Write A Story
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/15">
              <ArrowIcon />
            </span>
          </Link>
        </nav>

        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-label="Menu"
          aria-expanded={open}
          className="text-[#1f3d34] lg:hidden"
        >
          <Svg size={26}>
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="18" x2="21" y2="18" />
          </Svg>
        </button>
      </div>

      {open && (
        <div className="mx-4 mb-4 rounded-3xl border border-[#dfe7e1] bg-white p-3 shadow-xl lg:hidden">
          {[
            ...navLinks,
            { label: "Write A Story", href: "/write-a-story", key: "write" },
            { label: "About Us", href: "/about", key: "about" },
            { label: "Contact us", href: "/contact", key: "contact" },
          ].map((l) => (
            <Link
              key={l.label}
              href={l.href}
              onClick={() => setOpen(false)}
              className="block rounded-xl px-4 py-3 text-[15px] font-semibold text-[#22312c] hover:bg-[#eaf2ec]"
            >
              {l.label}
            </Link>
          ))}
        </div>
      )}
    </header>
  );
}
