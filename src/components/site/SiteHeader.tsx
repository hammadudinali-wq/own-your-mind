"use client";

import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import Link from "next/link";

const navLinks = [
  { label: "Anxiety", href: "/categories/anxiety", key: "anxiety" },
  { label: "Symptoms", href: "/categories/symptoms", key: "symptoms" },
  { label: "Treatments", href: "/categories/treatments", key: "treatments" },
  { label: "Therapy", href: "/categories/therapy", key: "therapy" },
  { label: "About Us", href: "/about", key: "about" },
  { label: "Contact Us", href: "/contact", key: "contact" },
  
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
    <div className="flex shrink-0 items-center gap-2 sm:gap-3">
      <img
        src="/header-gemini-logo.jpeg"
        alt="OWN YOUR MIND"
        className="h-10 w-10 shrink-0 rounded-full object-cover sm:h-12 sm:w-12"
      />
      <span className="brand-wordmark">OWN YOUR MIND</span>
    </div>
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
    <header className="sticky top-0 z-40 border-b border-[#e6e9df] bg-[#fcfaf6]/95 shadow-none backdrop-blur-none">
      <div className="mx-auto flex max-w-[1240px] items-center justify-between px-3 py-3.5 sm:px-4">
        <Link href="/" className="flex min-w-0 items-center gap-2 sm:gap-3">
          <LeafLogo />
          <span className="sr-only">{siteSettings.siteName}</span>
        </Link>

        <nav className="hidden items-center gap-7 lg:flex">
          {navLinks.map((l) => {
            const isActive = active === l.key;

            return (
              <Link
                key={l.label}
                href={l.href}
                className={l.label === "Contact Us"
                  ? "whitespace-nowrap rounded-full bg-[#1F3D34] px-5 py-2 text-[14px] font-semibold text-white transition-colors duration-300 hover:bg-[#1F3D34] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C66A32] focus-visible:ring-offset-2"
                  : `relative text-[14px] font-semibold transition-colors hover:text-[#1f3d34] ${
                      isActive
                        ? "text-[#1f3d34] after:absolute after:-bottom-1.5 after:left-0 after:h-0.5 after:w-full after:rounded-full after:bg-[#b9825a]"
                        : "text-[#3a4f45]"
                    }`}
              >
                {l.label}
              </Link>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-label="Menu"
          aria-expanded={open}
          className="shrink-0 rounded-full p-2 text-[#1f3d34] lg:hidden"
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
          {navLinks.map((l) => (
            <Link
              key={l.label}
              href={l.href}
              onClick={() => setOpen(false)}
              className={l.label === "Contact Us" ? "block whitespace-nowrap rounded-full bg-[#1F3D34] px-5 py-3 text-center text-[15px] font-semibold text-white transition-colors duration-300 hover:bg-[#1F3D34]" : "block rounded-xl px-4 py-3 text-[15px] font-semibold text-[#22312c] hover:bg-[#eaf2ec]"}
            >
              {l.label}
            </Link>
          ))}
        </div>
      )}
    </header>
  );
}







