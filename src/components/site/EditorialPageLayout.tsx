import type { ReactNode } from "react";
import HomeNavbar from "@/components/site/HomeNavbar";
import WebsiteHeading from "@/components/site/WebsiteHeading";

type EditorialPageLayoutProps = {
  eyebrow: string;
  titleId: string;
  title: string;
  intro: string;
  children: ReactNode;
};

type EditorialSectionProps = {
  number: string;
  title: string;
  children: ReactNode;
};

export function EditorialSection({
  number,
  title,
  children,
}: EditorialSectionProps) {
  return (
    <section className="rounded-[26px] border border-[#104D45]/10 bg-white/85 p-7 shadow-[0_10px_35px_rgba(16,77,69,0.035)] sm:p-10">
      <div className="flex items-start gap-5">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#104D45] font-mono text-xs font-bold tracking-wide text-[#8ACFB4]">
          {number}
        </span>

        <div className="min-w-0 flex-1">
          <h2 className="font-serif text-2xl font-semibold leading-tight text-[#104D45] sm:text-[28px]">
            {title}
          </h2>

          <div className="mt-5 space-y-4 text-sm leading-[1.95] text-[#65756d] sm:text-[15px]">
            {children}
          </div>
        </div>
      </div>
    </section>
  );
}

export default function EditorialPageLayout({
  eyebrow,
  titleId,
  title,
  intro,
  children,
}: EditorialPageLayoutProps) {
  return (
    <main className="min-h-screen overflow-x-clip bg-[#F7F3E8] text-[#173B32]">
      <HomeNavbar />

      <header className="relative isolate overflow-hidden bg-[#104D45] px-6 pb-20 pt-24 lg:px-10 lg:pb-24 lg:pt-28">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-32 -top-28 -z-10 h-[420px] w-[420px] rounded-full bg-[#dce9df]/20 blur-[100px]"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-32 -left-24 -z-10 h-[320px] w-[320px] rounded-full bg-[#f0dfce]/15 blur-[100px]"
        />

        <div className="relative mx-auto max-w-7xl">
          <div className="mx-auto max-w-4xl text-center">
            <div className="mb-7 inline-flex items-center gap-3 rounded-full border border-[#8ACFB4]/30 bg-[#8ACFB4]/10 px-5 py-2.5 text-[10px] font-bold uppercase tracking-[0.24em] text-[#8ACFB4]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#F27D68]" />
              {eyebrow}
            </div>

            <WebsiteHeading
              id={titleId}
              fallback={title}
              as="h1"
              className="font-serif text-5xl font-medium leading-[1.13] tracking-tight text-[#F7F3E8] sm:text-6xl lg:text-7xl"
            />

            <p className="mx-auto mt-8 max-w-2xl text-base leading-8 text-[#F7F3E8]/75 sm:text-lg">
              {intro}
            </p>
          </div>
        </div>
      </header>

      <section className="px-6 py-16 sm:py-20 lg:px-10 lg:py-24">
        <div className="mx-auto max-w-4xl">
          <div className="space-y-6">
            {children}
          </div>
        </div>
      </section>
    </main>
  );
}