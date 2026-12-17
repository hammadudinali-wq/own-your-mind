import { connection } from "next/server";
import WebsiteHeading from "@/components/site/WebsiteHeading";
import HomeNavbar from "@/components/site/HomeNavbar";
import Link from "next/link";
import { getPublicPageSeo } from "@/lib/public-page-seo";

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

export async function generateMetadata() {
  const seo = await getPublicPageSeo("about");
  return {
    title: seo.title,
    description: seo.description,
    alternates: { canonical: seo.canonical },
  };
}

export default async function AboutPage() {
  await connection();
  return (
    <main className="min-h-screen overflow-hidden bg-[#F5F4EB] text-[#11473A]">
      <HomeNavbar />

      {/* Hero */}
      <section className="relative overflow-hidden bg-[#11473A] px-6 pb-24 pt-24 lg:px-10 lg:pb-32 lg:pt-32">

        <div className="relative mx-auto max-w-7xl">
          <div className="mx-auto max-w-4xl text-center">
            <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-[#8ACFB4]/30 bg-[#8ACFB4]/10 px-5 py-2.5 text-[10px] font-bold tracking-[0.24em] text-[#8ACFB4] shadow-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-[#E96D59]" />
              OUR STORY · OUR PURPOSE
            </div>

            <WebsiteHeading id="about-title" fallback="A space to find yourself." as="h1" className="font-serif text-5xl font-medium leading-[1.13] tracking-tight text-[#F5F4EB] sm:text-6xl lg:text-8xl" />

            <p className="mx-auto mt-10 max-w-2xl text-base leading-8 text-[#F5F4EB]/90 sm:text-lg">
              Welcome to OWN YOUR MIND a place for thoughtful reading,
              meaningful stories and fresh perspectives. Because understanding
              yourself is where every meaningful journey begins.
            </p>

            <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
              <Link
                href="/blogs"
                className="rounded-full border border-[#8ACFB4]/35 bg-[#0B382F] px-8 py-4 text-sm font-semibold text-[#FAFAF7] shadow-none transition-colors duration-300 hover:bg-[#092E27]"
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
      <section className="bg-[#F5F4EB] px-6 py-24 text-[#11473A] lg:px-10 lg:py-32">
        <div className="mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-2 lg:gap-24">
          <div>
            <p className="text-[10px] font-bold tracking-[0.28em] text-[#E96D59]">
              WHY WE EXIST
            </p>

            <WebsiteHeading id="about-attention" fallback="Your mind deserves a little attention." as="h2" className="mt-6 font-serif text-4xl leading-tight sm:text-5xl lg:text-6xl" />

            <div className="mt-8 h-[2px] w-20 rounded-full bg-[#E96D59]" />

            <p className="mt-8 max-w-xl text-sm leading-8 text-[#526F63] sm:text-base">
              Life moves quickly. Between responsibilities, expectations and
              everyday challenges, we do not always make time to pause and
              reflect. OWN YOUR MIND was created as a space where ideas,
              experiences and thoughtful content can encourage that pause.
            </p>

            <p className="mt-5 max-w-xl text-sm leading-8 text-[#526F63] sm:text-base">
              We believe that reading can introduce new perspectives, stories
              can make us feel understood, and small moments of reflection can
              inspire meaningful personal growth.
            </p>
          </div>

          <div className="relative">
            <div className="absolute -inset-4 rounded-[34px] border border-[#11473A]/20" />

            <div className="relative overflow-hidden rounded-[28px] border border-[#11473A]/20 bg-[#DCECE2] p-9 sm:p-12">
              <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full border border-[#11473A]/20" />
              <div className="absolute -right-8 -top-8 h-40 w-40 rounded-full border border-[#11473A]/20" />

              <div className="relative">
                

                <h3 className="mt-4 font-serif text-3xl leading-relaxed text-[#11473A] sm:text-4xl">
                  The more you understand your mind, the more intentionally
                  you can shape your journey.
                </h3>

                <div className="mt-10 flex items-center gap-4">
                  <div className="h-px w-12 bg-[#E96D59]" />
                  <p className="text-[10px] font-bold tracking-[0.25em] text-[#E96D59]">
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
            <p className="text-[10px] font-bold tracking-[0.28em] text-[#E96D59]">
              WHAT MATTERS TO US
            </p>

            <WebsiteHeading id="about-words" fallback="More than just words." as="h2" className="mt-5 font-serif text-4xl font-medium text-[#11473A] sm:text-5xl" />

            <p className="mt-5 text-sm leading-7 text-[#63786E] sm:text-base">
              Everything we share is guided by a simple idea: meaningful
              content should encourage reflection, curiosity and growth.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {values.map((value) => (
              <article
                key={value.number}
                className="group relative overflow-hidden rounded-[26px] border border-[#E6E3D8] bg-[#FFFEFA] p-8 transition-all duration-500 hover:-translate-y-2 hover:border-[#b7c9b9] hover:shadow-[0_22px_55px_rgba(34,49,44,0.08)] sm:p-10"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold tracking-[0.2em] text-[#a0aaa2]">
                    {value.number}
                  </span>
                </div>

                <h3 className="mt-9 font-serif text-2xl font-semibold text-[#11473A]">
                  {value.title}
                </h3>

                <p className="mt-4 text-sm leading-8 text-[#63786E]">
                  {value.description}
                </p>

                <div className="mt-8 h-[2px] w-10 rounded-full bg-[#E96D59] transition-all duration-500 group-hover:w-20" />
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Closing CTA */}
      <section className="px-6 pb-24 lg:px-10 lg:pb-28">
        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[32px] bg-[#DCECE2] px-7 py-16 text-center sm:px-12 sm:py-20">
          <div className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full border border-[#89C8AC]/60" />
          <div className="pointer-events-none absolute -bottom-28 -left-20 h-72 w-72 rounded-full border border-[#89C8AC]/60" />

          <div className="relative mx-auto max-w-2xl">
            <p className="text-[10px] font-bold tracking-[0.28em] text-[#E96D59]">
              YOUR JOURNEY STARTS HERE
            </p>

            <WebsiteHeading id="about-perspective" fallback="Make room for a new perspective." as="h2" className="mt-5 font-serif text-4xl leading-tight text-[#11473A] sm:text-5xl" />

            <p className="mt-6 text-sm leading-8 text-[#526F63]">
              Explore thoughtful articles, discover new ideas and take a
              moment for yourself.
            </p>

            <Link
              href="/blogs"
              className="mt-9 inline-flex items-center gap-3 rounded-full bg-[#11473A] px-8 py-4 text-sm font-semibold text-white transition-all duration-300 hover:-translate-y-1 hover:bg-[#0B382F] hover:shadow-xl"
            >
              Start Exploring
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}










