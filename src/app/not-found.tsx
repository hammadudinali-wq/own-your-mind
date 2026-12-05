import Link from "next/link";
import SiteHeader from "@/components/site/SiteHeader";

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main className="relative flex min-h-[75vh] items-center justify-center overflow-hidden bg-[#f7f5ef] px-5 py-20">
        <div className="pointer-events-none absolute -left-32 top-10 h-80 w-80 rounded-full bg-[#eaf2ec] blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -right-20 h-96 w-96 rounded-full bg-[#F4B183]/15 blur-3xl" />

        <div className="relative mx-auto w-full max-w-[760px] text-center">
          <div className="mx-auto mb-8 flex h-20 w-20 items-center justify-center rounded-full border border-[#dfe7e1] bg-white shadow-sm">
            <svg viewBox="0 0 48 48" fill="none" className="h-10 w-10" aria-hidden="true">
              <path d="M24 8v17" stroke="#3f6b5a" strokeWidth="2.5" strokeLinecap="round"/>
              <path d="M24 32v.5" stroke="#F4B183" strokeWidth="4" strokeLinecap="round"/>
              <circle cx="24" cy="24" r="19" stroke="#6f9a86" strokeWidth="1.5"/>
            </svg>
          </div>

          <p className="text-sm font-bold uppercase tracking-[0.25em] text-[#b9825a]">
            Page not found
          </p>

          <h1 className="mt-5 font-serif text-[100px] font-bold leading-none tracking-[-0.07em] text-[#1f3d34] sm:text-[140px]">
            404
          </h1>

          <div className="mx-auto mt-5 h-1 w-16 rounded-full bg-[#F4B183]" />

          <h2 className="mt-8 font-serif text-3xl font-bold leading-tight text-[#1f3d34] sm:text-4xl">
            This page seems to have wandered off.
          </h2>

          <p className="mx-auto mt-5 max-w-[510px] text-[15px] leading-8 text-[#5d6d66] sm:text-base">
            The page you are looking for may have moved, changed its address,
            or may no longer be available. Let&apos;s help you find your way back.
          </p>

          <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/"
              className="inline-flex min-h-12 items-center justify-center rounded-full bg-[#1f3d34] px-8 py-3 text-xs font-bold uppercase tracking-[0.12em] text-white shadow-md transition-all hover:-translate-y-0.5 hover:bg-[#3f6b5a] hover:shadow-lg"
            >
              Back to Homepage
              <span className="ml-3 text-[#F4B183]">→</span>
            </Link>

            <Link
              href="/blogs"
              className="inline-flex min-h-12 items-center justify-center rounded-full border border-[#cbd9d0] bg-white px-8 py-3 text-xs font-bold uppercase tracking-[0.12em] text-[#1f3d34] transition-all hover:-translate-y-0.5 hover:border-[#6f9a86] hover:bg-[#eaf2ec]"
            >
              Explore Articles
            </Link>
          </div>

          <p className="mt-12 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8a9990]">
            OWN YOUR MIND · Find your way forward
          </p>
        </div>
      </main>
    </>
  );
}