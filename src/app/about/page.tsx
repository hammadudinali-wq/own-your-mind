
import Link from "next/link";

const values = [
  {
    number: "01",
    title: "Self Awareness",
    description:
      "Understand your thoughts, emotions and experiences. Every step towards knowing yourself is a step towards growth.",
    icon: "✦",
  },
  {
    number: "02",
    title: "Personal Growth",
    description:
      "Discover fresh perspectives, build positive habits and keep moving towards becoming a better version of yourself.",
    icon: "↗",
  },
  {
    number: "03",
    title: "Mindful Living",
    description:
      "Slow down, reflect and find meaning in everyday moments. A little awareness can make a meaningful difference.",
    icon: "◌",
  },
];

export default function AboutPage() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#f7f5ef] text-[#22312c]">
      {/* Navigation */}
      <header className="relative z-10 border-b border-[#e5e7df] bg-[#f7f5ef]/95">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5 lg:px-10">
          <Link href="/" className="group flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#16322a] text-xl font-semibold text-[#e8b88a] transition-transform duration-300 group-hover:rotate-[-6deg]">
              O
            </div>

            <div>
              <p className="font-serif text-xl font-semibold tracking-wide text-[#16322a]">
                OWN YOUR MIND
              </p>
              <p className="mt-0.5 text-[9px] font-semibold tracking-[0.28em] text-[#8a948d]">
                READ · REFLECT · GROW
              </p>
            </div>
          </Link>

          <nav className="hidden items-center gap-8 text-sm font-medium text-[#5d6d66] md:flex">
            <Link href="/" className="transition-colors hover:text-[#b9825a]">
              Home
            </Link>
            <Link href="/blogs" className="transition-colors hover:text-[#b9825a]">
              Blogs
            </Link>
            <Link
              href="/about"
              className="relative font-semibold text-[#3f6b5a] after:absolute after:-bottom-2 after:left-0 after:h-[2px] after:w-full after:rounded-full after:bg-[#b9825a]"
            >
              About
            </Link>
            <Link href="/contact" className="transition-colors hover:text-[#b9825a]">
              Contact
            </Link>
          </nav>

          <Link
            href="/blogs"
            className="rounded-full bg-[#16322a] px-5 py-3 text-xs font-semibold tracking-wide text-white transition-all duration-300 hover:bg-[#2c5646] hover:shadow-lg hover:shadow-[#16322a]/15"
          >
            Explore Articles
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="relative px-6 pb-24 pt-24 lg:px-10 lg:pb-32 lg:pt-32">
        <div className="pointer-events-none absolute -right-32 -top-28 h-[420px] w-[420px] rounded-full bg-[#dce9df]/70 blur-[100px]" />
        <div className="pointer-events-none absolute -left-32 bottom-0 h-[300px] w-[300px] rounded-full bg-[#f0dfce]/60 blur-[100px]" />

        <div className="relative mx-auto max-w-7xl">
          <div className="mx-auto max-w-4xl text-center">
            <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-[#dce5dc] bg-white/70 px-5 py-2.5 text-[10px] font-bold tracking-[0.24em] text-[#557565] shadow-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-[#b9825a]" />
              OUR STORY · OUR PURPOSE
            </div>

            <h1 className="font-serif text-5xl font-medium leading-[1.13] tracking-tight text-[#16322a] sm:text-6xl lg:text-8xl">
              A space to
              <br />
              <span className="relative inline-block italic text-[#9b7656]">
                find yourself.
                <svg
                  className="absolute -bottom-3 left-0 w-full"
                  viewBox="0 0 340 14"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M3 10C83 1 224 1 337 8"
                    stroke="#b9825a"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </h1>

            <p className="mx-auto mt-10 max-w-2xl text-base leading-8 text-[#718078] sm:text-lg">
              Welcome to OWN YOUR MIND — a place for thoughtful reading,
              meaningful stories and fresh perspectives. Because understanding
              yourself is where every meaningful journey begins.
            </p>

            <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
              <Link
                href="/blogs"
                className="rounded-full bg-[#16322a] px-8 py-4 text-sm font-semibold text-white shadow-lg shadow-[#16322a]/10 transition-all duration-300 hover:-translate-y-1 hover:bg-[#2c5646]"
              >
                Discover Our Blogs →
              </Link>

              <Link
                href="/contact"
                className="rounded-full border border-[#d9dfd7] bg-white/70 px-8 py-4 text-sm font-semibold text-[#3f6b5a] transition-all duration-300 hover:-translate-y-1 hover:border-[#6f9a86]"
              >
                Get in Touch
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Editorial Statement */}
      <section className="bg-[#16322a] px-6 py-24 text-white lg:px-10 lg:py-32">
        <div className="mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-2 lg:gap-24">
          <div>
            <p className="text-[10px] font-bold tracking-[0.28em] text-[#d9b18c]">
              WHY WE EXIST
            </p>

            <h2 className="mt-6 font-serif text-4xl leading-tight sm:text-5xl lg:text-6xl">
              Your mind deserves
              <br />
              <span className="italic text-[#e8b88a]">a little attention.</span>
            </h2>

            <div className="mt-8 h-[2px] w-20 rounded-full bg-[#b9825a]" />

            <p className="mt-8 max-w-xl text-sm leading-8 text-[#c0cec5] sm:text-base">
              Life moves quickly. Between responsibilities, expectations and
              everyday challenges, we do not always make time to pause and
              reflect. OWN YOUR MIND was created as a space where ideas,
              experiences and thoughtful content can encourage that pause.
            </p>

            <p className="mt-5 max-w-xl text-sm leading-8 text-[#c0cec5] sm:text-base">
              We believe that reading can introduce new perspectives, stories
              can make us feel understood, and small moments of reflection can
              inspire meaningful personal growth.
            </p>
          </div>

          <div className="relative">
            <div className="absolute -inset-4 rounded-[34px] border border-white/10" />

            <div className="relative overflow-hidden rounded-[28px] border border-white/10 bg-[#244639] p-9 sm:p-12">
              <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full border border-white/10" />
              <div className="absolute -right-8 -top-8 h-40 w-40 rounded-full border border-white/10" />

              <div className="relative">
                <p className="text-5xl text-[#e8b88a]">“</p>

                <h3 className="mt-4 font-serif text-3xl leading-relaxed text-white sm:text-4xl">
                  The more you understand your mind, the more intentionally
                  you can shape your journey.
                </h3>

                <div className="mt-10 flex items-center gap-4">
                  <div className="h-px w-12 bg-[#e8b88a]" />
                  <p className="text-[10px] font-bold tracking-[0.25em] text-[#d9b18c]">
                    OWN YOUR MIND
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Our Values */}
      <section className="px-6 py-24 lg:px-10 lg:py-32">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto mb-16 max-w-2xl text-center">
            <p className="text-[10px] font-bold tracking-[0.28em] text-[#a47b59]">
              WHAT MATTERS TO US
            </p>

            <h2 className="mt-5 font-serif text-4xl font-medium text-[#16322a] sm:text-5xl">
              More than just words.
            </h2>

            <p className="mt-5 text-sm leading-7 text-[#87928b] sm:text-base">
              Everything we share is guided by a simple idea: meaningful
              content should encourage reflection, curiosity and growth.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {values.map((value) => (
              <article
                key={value.number}
                className="group relative overflow-hidden rounded-[26px] border border-[#e5e8df] bg-white p-8 transition-all duration-500 hover:-translate-y-2 hover:border-[#b7c9b9] hover:shadow-[0_22px_55px_rgba(34,49,44,0.08)] sm:p-10"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold tracking-[0.2em] text-[#a0aaa2]">
                    {value.number}
                  </span>

                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#edf3ec] text-2xl text-[#557565] transition-all duration-300 group-hover:bg-[#16322a] group-hover:text-[#e8b88a]">
                    {value.icon}
                  </span>
                </div>

                <h3 className="mt-9 font-serif text-2xl font-semibold text-[#16322a]">
                  {value.title}
                </h3>

                <p className="mt-4 text-sm leading-8 text-[#7c8981]">
                  {value.description}
                </p>

                <div className="mt-8 h-[2px] w-10 rounded-full bg-[#d7b18d] transition-all duration-500 group-hover:w-20" />
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Closing CTA */}
      <section className="px-6 pb-24 lg:px-10 lg:pb-28">
        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[32px] bg-[#e9eee5] px-7 py-16 text-center sm:px-12 sm:py-20">
          <div className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full border border-[#b7c9b9]/50" />
          <div className="pointer-events-none absolute -bottom-28 -left-20 h-72 w-72 rounded-full border border-[#b7c9b9]/50" />

          <div className="relative mx-auto max-w-2xl">
            <p className="text-[10px] font-bold tracking-[0.28em] text-[#8b765f]">
              YOUR JOURNEY STARTS HERE
            </p>

            <h2 className="mt-5 font-serif text-4xl leading-tight text-[#16322a] sm:text-5xl">
              Make room for
              <br />
              <span className="italic text-[#9b7656]">a new perspective.</span>
            </h2>

            <p className="mt-6 text-sm leading-8 text-[#718078]">
              Explore thoughtful articles, discover new ideas and take a
              moment for yourself.
            </p>

            <Link
              href="/blogs"
              className="mt-9 inline-flex items-center gap-3 rounded-full bg-[#16322a] px-8 py-4 text-sm font-semibold text-white transition-all duration-300 hover:-translate-y-1 hover:bg-[#2c5646] hover:shadow-xl"
            >
              Start Exploring
              <span className="text-lg">→</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#e5e7df] bg-[#f1f2eb] px-6 py-8 lg:px-10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left">
          <p className="font-serif text-lg font-semibold tracking-wide text-[#16322a]">
            OWN YOUR MIND
          </p>

          <p className="text-xs text-[#87928b]">
            © 2026 OWN YOUR MIND. All rights reserved.
          </p>

          <Link
            href="/"
            className="text-xs font-semibold text-[#557565] transition-colors hover:text-[#b9825a]"
          >
            Back to Home ↑
          </Link>
        </div>
      </footer>
    </main>
  );
}
