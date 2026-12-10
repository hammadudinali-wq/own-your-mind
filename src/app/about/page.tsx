import { connection } from "next/server";
import WebsiteHeading from "@/components/site/WebsiteHeading";
import HomeNavbar from "@/components/site/HomeNavbar";
import Link from "next/link";

const values = [
  {
    number: "01",
    title: "Self Awareness",
    description:
      "Understand your thoughts, emotions and experiences. Every step towards knowing yourself is a step towards growth.",
  },
  {
    number: "02",
    title: "Personal Growth",
    description:
      "Discover fresh perspectives, build positive habits and keep moving towards becoming a better version of yourself.",
  },
  {
    number: "03",
    title: "Mindful Living",
    description:
      "Slow down, reflect and find meaning in everyday moments. A little awareness can make a meaningful difference.",
  },
];

export const instant = false;

export const metadata = {
  title: "About Us | OWN YOUR MIND",
  description: "Learn about the mission, vision and approach of OWN YOUR MIND.",
};

export default async function AboutPage() {
  await connection();
  return (
    <main className="min-h-screen overflow-hidden bg-[#F7F3E8] text-[#173B32]">
      <HomeNavbar />

      {/* Hero */}
      <section className="relative overflow-hidden bg-[#104D45] px-6 pb-24 pt-24 lg:px-10 lg:pb-32 lg:pt-32">

        <div className="relative mx-auto max-w-7xl">
          <div className="mx-auto max-w-4xl text-center">
            <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-[#8ACFB4]/30 bg-[#8ACFB4]/10 px-5 py-2.5 text-[10px] font-bold tracking-[0.24em] text-[#8ACFB4] shadow-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-[#F27D68]" />
              OUR STORY · OUR PURPOSE
            </div>

            <WebsiteHeading id="about-title" fallback="A space to find yourself." as="h1" className="font-serif text-5xl font-medium leading-[1.13] tracking-tight text-[#F7F3E8] sm:text-6xl lg:text-8xl" />

            <p className="mx-auto mt-10 max-w-2xl text-base leading-8 text-[#F7F3E8]/75 sm:text-lg">
              Welcome to OWN YOUR MIND a place for thoughtful reading,
              meaningful stories and fresh perspectives. Because understanding
              yourself is where every meaningful journey begins.
            </p>

            <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
              <Link
                href="/blogs"
                className="rounded-full border border-[#8ACFB4]/35 bg-[#103F32] px-8 py-4 text-sm font-semibold text-[#FAFAF7] shadow-none transition-colors duration-300 hover:bg-[#0D382D]"
              >
                Discover Our Blogs</Link>

              <Link
                href="/contact"
                className="rounded-full border border-[#E3EDE7] bg-[#E3EDE7] px-8 py-4 text-sm font-semibold text-[#154C39] shadow-none transition-colors duration-300 hover:bg-[#D4E4DA]"
              >
                Get in Touch
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Editorial Statement */}
      <section className="bg-[#104D45] px-6 py-24 text-white lg:px-10 lg:py-32">
        <div className="mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-2 lg:gap-24">
          <div>
            <p className="text-[10px] font-bold tracking-[0.28em] text-[#d9b18c]">
              WHY WE EXIST
            </p>

            <WebsiteHeading id="about-attention" fallback="Your mind deserves a little attention." as="h2" className="mt-6 font-serif text-4xl leading-tight sm:text-5xl lg:text-6xl" />

            <div className="mt-8 h-[2px] w-20 rounded-full bg-[#F27D68]" />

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

            <WebsiteHeading id="about-words" fallback="More than just words." as="h2" className="mt-5 font-serif text-4xl font-medium text-[#104D45] sm:text-5xl" />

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
                </div>

                <h3 className="mt-9 font-serif text-2xl font-semibold text-[#104D45]">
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

            <WebsiteHeading id="about-perspective" fallback="Make room for a new perspective." as="h2" className="mt-5 font-serif text-4xl leading-tight text-[#104D45] sm:text-5xl" />

            <p className="mt-6 text-sm leading-8 text-[#718078]">
              Explore thoughtful articles, discover new ideas and take a
              moment for yourself.
            </p>

            <Link
              href="/blogs"
              className="mt-9 inline-flex items-center gap-3 rounded-full bg-[#104D45] px-8 py-4 text-sm font-semibold text-white transition-all duration-300 hover:-translate-y-1 hover:bg-[#2c5646] hover:shadow-xl"
            >
              Start Exploring
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}










