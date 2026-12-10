"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

/* ---------- ICONS ---------- */
function Svg({ children, size = 20 }: { children: ReactNode; size?: number }) {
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

const HomeIcon = () => (
  <Svg size={18}>
    <path d="M3 11l9-8 9 8" />
    <path d="M5 10v10h14V10" />
  </Svg>
);

const PostsIcon = () => (
  <Svg size={18}>
    <rect x="4" y="3" width="16" height="18" rx="2" />
    <line x1="8" y1="8" x2="16" y2="8" />
    <line x1="8" y1="12" x2="16" y2="12" />
    <line x1="8" y1="16" x2="13" y2="16" />
  </Svg>
);

const GridIcon = () => (
  <Svg size={18}>
    <rect x="3" y="3" width="7" height="7" rx="1.5" />
    <rect x="14" y="3" width="7" height="7" rx="1.5" />
    <rect x="3" y="14" width="7" height="7" rx="1.5" />
    <rect x="14" y="14" width="7" height="7" rx="1.5" />
  </Svg>
);

const ImageIcon = () => (
  <Svg size={18}>
    <rect x="3" y="3" width="18" height="18" rx="2" />
    <circle cx="8.5" cy="8.5" r="1.5" />
    <polyline points="21 15 16 10 5 21" />
  </Svg>
);


const ChartIcon = () => (
  <Svg size={18}>
    <path d="M3 3v18h18" />
    <path d="m7 14 4-4 4 4 6-7" />
  </Svg>
);
const SlidersIcon = () => (
  <Svg size={18}>
    <line x1="4" y1="7" x2="20" y2="7" />
    <line x1="4" y1="12" x2="20" y2="12" />
    <line x1="4" y1="17" x2="20" y2="17" />
    <circle cx="9" cy="7" r="2" fill="currentColor" />
    <circle cx="15" cy="12" r="2" fill="currentColor" />
    <circle cx="8" cy="17" r="2" fill="currentColor" />
  </Svg>
);

const PlusIcon = () => (
  <Svg size={16}>
    <line x1="12" y1="5" x2="12" y2="19" />
    <line x1="5" y1="12" x2="19" y2="12" />
  </Svg>
);

const MenuIcon = () => (
  <Svg size={24}>
    <line x1="3" y1="6" x2="21" y2="6" />
    <line x1="3" y1="12" x2="21" y2="12" />
    <line x1="3" y1="18" x2="21" y2="18" />
  </Svg>
);

const ExternalIcon = () => (
  <Svg size={15}>
    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
    <polyline points="15 3 21 3 21 9" />
    <line x1="10" y1="14" x2="21" y2="3" />
  </Svg>
);

/* ---------- PREMIUM BRAND MARK ---------- */
function BrandMark() {
  return (
    <span className="flex h-12 w-12 shrink-0 items-center justify-center">
      <img
        src="/header-gemini-logo.jpeg"
        alt="OWN YOUR MIND"
        className="h-12 w-12 rounded-full object-cover"
      />
    </span>
  );
}

/* ---------- DATA ---------- */
const navigation = [
  { label: "Overview", href: "/admin/dashboard", icon: <HomeIcon /> },
    { label: "Website Content Manager", href: "/admin/dashboard/website-content", icon: <HomeIcon /> },
  { label: "All Posts", href: "/admin/dashboard/posts", icon: <PostsIcon /> },
    { label: "Authors", href: "/admin/dashboard/authors" },
  { label: "Anxiety", href: "/admin/dashboard/category-posts/anxiety", icon: <GridIcon /> },
  { label: "Symptoms", href: "/admin/dashboard/category-posts/symptoms", icon: <GridIcon /> },
  { label: "Treatments", href: "/admin/dashboard/category-posts/treatments", icon: <GridIcon /> },
  { label: "Therapy", href: "/admin/dashboard/category-posts/therapy", icon: <GridIcon /> },
  { label: "Therapy Resources", href: "/admin/dashboard/therapy-resources", icon: <GridIcon /> },
  { label: "Categories", href: "/admin/dashboard/categories", icon: <GridIcon /> },
  { label: "Site Stats", href: "/admin/dashboard/site-stats", icon: <ChartIcon /> },
  { label: "Ads Manager", href: "/admin/dashboard/ads", icon: <ImageIcon /> },
  { label: "Media", href: "/admin/dashboard/media", icon: <ImageIcon /> },
  { label: "Settings", href: "/admin/dashboard/settings", icon: <SlidersIcon /> },
];

function isActive(pathname: string, href: string) {
  if (href === "/admin/dashboard") return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

function pageTitle(pathname: string) {
  if (pathname.startsWith("/admin/dashboard/users")) return "Users Management";
  if (pathname.startsWith("/admin/dashboard/posts/new")) return "Create Article";
  if (pathname.startsWith("/admin/dashboard/posts")) return "All Posts";
  if (pathname.startsWith("/admin/dashboard/categories")) return "Categories";
  if (pathname.startsWith("/admin/dashboard/freebies")) return "Freebies";
  if (pathname.startsWith("/admin/dashboard/podcasts")) return "Podcast Studio";
  if (pathname.startsWith("/admin/dashboard/webinars")) return "Webinar Studio";
  if (pathname.startsWith("/admin/dashboard/ads")) return "Ads Manager";
  if (pathname.startsWith("/admin/dashboard/media")) return "Media Library";
  if (pathname.startsWith("/admin/dashboard/settings")) return "Settings";
  if (pathname.startsWith("/admin/dashboard/site-stats")) return "Site Stats";
  return "Dashboard Overview";
}

/* ---------- SIDEBAR ---------- */
function SidebarContent({
  pathname,
  onNavigate,
  role,
}: {
  pathname: string;
  onNavigate?: () => void;
  role: "administrator" | "editor" | "author";
}) {
  return (
    <div className="relative flex h-full flex-col overflow-hidden bg-gradient-to-b from-[#16322a] via-[#1f3d34] to-[#2c5646] text-white">
      <div
        className="pointer-events-none absolute inset-0 opacity-50"
        style={{
          backgroundImage: "radial-gradient(rgba(255,255,255,0.10) 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      />
      <div className="pointer-events-none absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-[#e8b88a]/20 blur-3xl" />

      {/* Premium Brand */}
      <div className="relative border-b border-white/10 px-7 pb-6 pt-8">
        <Link
          href="/admin/dashboard"
          onClick={onNavigate}
          className="group flex items-center gap-3"
        >
          <BrandMark />

          <span className="flex min-w-0 flex-col font-serif leading-none">
            <span className="text-[17px] font-semibold tracking-[0.15em] text-[#f7f4ec]">
              OWN YOUR
            </span>
            <span className="mt-1.5 text-[20px] font-semibold tracking-[0.19em] text-[#ffad66]">
              MIND.
            </span>
          </span>
        </Link>

        {/* Animated curved golden underline */}
        <div className="mt-4 w-full overflow-hidden">
          <svg
            viewBox="0 0 280 34"
            className="h-[34px] w-full overflow-visible"
            fill="none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="brandWaveGradient" x1="0" y1="0" x2="280" y2="0">
                <stop offset="0%" stopColor="#8F7652" stopOpacity="0.15" />
                <stop offset="45%" stopColor="#E8B88A" />
                <stop offset="100%" stopColor="#8F7652" stopOpacity="0.2" />
              </linearGradient>
              <filter id="brandWaveGlow" x="-20%" y="-100%" width="140%" height="300%">
                <feGaussianBlur stdDeviation="2.5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            <path
              d="M3 18 C35 2,58 31,91 15 S150 3,180 17 S239 28,277 8"
              stroke="#E8B88A"
              strokeWidth="1.5"
              strokeOpacity="0.18"
              strokeLinecap="round"
            />

            <path
              d="M3 18 C35 2,58 31,91 15 S150 3,180 17 S239 28,277 8"
              stroke="url(#brandWaveGradient)"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeDasharray="65 215"
              filter="url(#brandWaveGlow)"
            >
              <animate
                attributeName="stroke-dashoffset"
                from="280"
                to="0"
                dur="4s"
                repeatCount="indefinite"
              />
              <animate
                attributeName="opacity"
                values="0.45;1;0.45"
                dur="3s"
                repeatCount="indefinite"
              />
            </path>
          </svg>
        </div>

        <p className="mt-2 flex items-center gap-2 text-[9px] font-semibold uppercase tracking-[0.25em] text-white/50">
          <span className="h-px w-5 bg-[#e8b88a]/70" />
          Administration Panel
        </p>
      </div>

      {/* Nav */}
      <nav className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-7">
        <p className="mb-4 px-3 text-[10px] font-bold uppercase tracking-[0.25em] text-white/45">
          Workspace
        </p>

        <div className="space-y-1.5">
          {navigation
            .filter((item) =>
              role === "administrator" ||
              item.href === "/admin/dashboard" ||
              item.href === "/admin/dashboard/posts" || (role === "author" && item.href === "/admin/dashboard/posts/new"))
            .concat(role === "administrator" ? [{ label: "Users", href: "/admin/dashboard/users", icon: <PostsIcon /> }] : role === "author" ? [{ label: "New Article", href: "/admin/dashboard/posts/new", icon: <PlusIcon /> }] : [])
            .map((item) => {
            const active = isActive(pathname, item.href);

            return (
              <Link
                key={item.label}
                href={item.href}
                onClick={onNavigate}
                className={`flex items-center gap-3 rounded-2xl px-3 py-2.5 text-[14px] font-semibold transition-all ${
                  active
                    ? "bg-white text-[#1f3d34] shadow-[0_14px_28px_-14px_rgba(0,0,0,0.5)]"
                    : "text-white/75 hover:bg-white/10 hover:text-white"
                }`}
              >
                <span
                  className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                    active
                      ? "bg-[#e4f1e8] text-[#3f6b5a]"
                      : "bg-white/10 text-white/80"
                  }`}
                >
                  {item.icon}
                </span>

                {item.label}

                {active && (
                  <span className="ml-auto h-2 w-2 rounded-full bg-[#b9825a]" />
                )}
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Bottom card */}
      <div className="relative p-5">
        <div className="rounded-3xl border border-white/15 bg-white/10 p-5 backdrop-blur-sm">
          <p className="font-serif text-[18px] font-bold">Content Studio</p>

          <p className="mt-2 text-[13px] leading-5 text-white/70">
            Manage your articles and grow your blog from one place.
          </p>

          <Link
            href="/"
            target="_blank"
            className="mt-4 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-[13px] font-bold text-[#1f3d34] transition-all hover:-translate-y-0.5 hover:bg-[#fbf6ec]"
          >
            View Website
            <ExternalIcon />
          </Link>
        </div>
      </div>
    </div>
  );
}

/* ---------- SHELL ---------- */
export default function DashboardShell({
  children,
  role,
}: {
  children: ReactNode;
  role: "administrator" | "editor" | "author";
}) {
  const pathname = usePathname() ?? "";
  const [open, setOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-[#f6f7f3] text-[#22312c]">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen w-[270px] shrink-0 lg:block">
        <SidebarContent pathname={pathname} role={role} />
      </aside>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="h-full w-[280px] max-w-[85%] shadow-2xl">
            <SidebarContent
              pathname={pathname}
              role={role}
              onNavigate={() => setOpen(false)}
            />
          </div>

          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setOpen(false)}
            className="flex-1 bg-[#16322a]/50 backdrop-blur-sm"
          />
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top bar */}
        <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-2 border-b border-[#e5eae4] bg-white/90 px-3 py-4 backdrop-blur sm:gap-4 sm:px-8 lg:px-10">
          <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-4">
            <button
              type="button"
              aria-label="Open menu"
              onClick={() => setOpen(true)}
              className="text-[#1f3d34] lg:hidden"
            >
              <MenuIcon />
            </button>

            <div>
              <p className="text-xs font-medium text-[#8a9890]">
                OWN YOUR MIND / Dashboard
              </p>

              <h2 className="mt-0.5 break-words font-serif text-[18px] font-bold leading-tight text-[#1f3d34] sm:text-[26px]">
                {pageTitle(pathname)}
              </h2>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <Link
              href="/admin/dashboard/posts/new"
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-b from-[#3f6b5a] to-[#1f3d34] px-3 py-2.5 text-[12px] font-bold text-white shadow-[0_14px_26px_-14px_rgba(31,61,52,0.8)] sm:px-5 sm:text-[13px] ring-1 ring-inset ring-white/15 transition-all hover:-translate-y-0.5 sm:text-sm"
            >
              <PlusIcon />
              Create Article
            </Link>

            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#dce8de] bg-[#eaf2ec] text-sm font-bold text-[#3f6b5a] sm:h-11 sm:w-11">
              A
            </div>
          </div>
        </header>

        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  );
}
















