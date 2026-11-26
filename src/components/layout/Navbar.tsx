"use client";

import Link from "next/link";

const navigation = [
  { label: "Latest", href: "#latest" },
  { label: "Entrepreneurs", href: "#entrepreneurs" },
  { label: "Business Ideas", href: "#business-ideas" },
  { label: "Technology", href: "#technology" },
  { label: "Leadership", href: "#leadership" },
];

export default function Navbar() {
  return (
    <nav
      aria-label="Main navigation"
      className="sticky top-0 z-50 w-full border-b border-[#e5e8df] bg-[#fbfaf6]/95 shadow-[0_5px_24px_-18px_rgba(38,61,50,0.35)] backdrop-blur-xl"
    >
      <div className="mx-auto flex min-h-[68px] max-w-[1380px] items-center justify-center px-4 sm:px-6">
        <div className="flex w-full items-center justify-start gap-2 overflow-x-auto py-3 sm:justify-center sm:gap-3 lg:gap-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {navigation.map((item, index) => (
            <Link
              key={item.label}
              href={item.href}
              className="group relative flex shrink-0 items-center rounded-full px-4 py-2.5 text-[10px] font-bold uppercase tracking-[0.16em] text-[#536258] transition-all duration-300 hover:bg-[#edf1e9] hover:text-[#263d32] sm:px-5 sm:text-[11px]"
            >
              {item.label}

              <span className="pointer-events-none absolute bottom-[3px] left-1/2 h-[2px] w-0 -translate-x-1/2 rounded-full bg-[#b68c5e] transition-all duration-300 ease-out group-hover:w-[55%]" />

              {index !== navigation.length - 1 && (
                <span className="pointer-events-none absolute -right-1.5 hidden h-1 w-1 rounded-full bg-[#c8b99f]/60 sm:block" />
              )}
            </Link>
          ))}
        </div>
      </div>
    </nav>
  );
}
