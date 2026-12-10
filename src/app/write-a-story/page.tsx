import { connection } from "next/server";
import WebsiteHeading from "@/components/site/WebsiteHeading";
import HomeNavbar from "@/components/site/HomeNavbar";
import Link from "next/link";

const contributorSections = [
  {
    number: "01",
    title: "Topics We Welcome",
    description:
      "We welcome thoughtful articles about personal growth, self-awareness, everyday experiences, emotional well-being and mindful living. Contributions should offer readers useful perspectives and meaningful ideas.",
  },
  {
    number: "02",
    title: "Submission Guidelines",
    description:
      "Send original, clearly written work that is relevant to our readers. Include a suitable title, well-organized paragraphs and a short introduction about yourself. Please do not submit copied or previously published work without disclosing its publication history.",
  },
  {
    number: "03",
    title: "Editorial Review",
    description:
      "Our editorial team reviews submissions for relevance, originality, clarity and suitability. We may request edits before publication. Sending an article does not guarantee acceptance or publication.",
  },
];

export const instant = false;

export const metadata = {
  title: "Write for Us | OWN YOUR MIND",
  description:
    "Share thoughtful stories, useful perspectives and original articles with the OWN YOUR MIND community.",
};

export default async function WriteForUsPage() {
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
              WRITE · SHARE · INSPIRE
            </div>

            <WebsiteHeading
              id="write-for-us-title"
              fallback="Share your voice with us."
              as="h1"
              className="font-serif text-5xl font-medium leading-[1.13] tracking-tight text-[#F7F3E8] sm:text-6xl lg:text-8xl"
            />

            <p className="mx-auto mt-10 max-w-2xl text-base leading-8 text-[#F7F3E8]/75 sm:text-lg">
              Have an idea, experience or perspective worth sharing?
              Contribute original writing that encourages reflection,
              offers useful insight and gives readers something meaningful
              to take away.
            </p>

            <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
              <Link
                href="#submission-guidelines"
                className="rounded-full border border-[#8ACFB4]/35 bg-[#103F32] px-8 py-4 text-sm font-semibold text-[#FAFAF7] shadow-none transition-colors duration-300 hover:bg-[#0D382D]"
              >
                Read Guidelines
              </Link>

              <Link
                href="/contact"
                className="rounded-full border border-[#E3EDE7] bg-[#E3EDE7] px-8 py-4 text-sm font-semibold text-[#154C39] shadow-none transition-colors duration-300 hover:bg-[#D4E4DA]"
              >
                Contact Us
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
              THE POWER OF SHARED STORIES
            </p>

            <WebsiteHeading
              id="write-editorial-heading"
              fallback="Every meaningful perspective has a place."
              as="h2"
              className="mt-6 font-serif text-4xl leading-tight sm:text-5xl lg:text-6xl"
            />

            <div className="mt-8 h-[2px] w-20 rounded-full bg-[#F27D68]" />

            <p className="mt-8 max-w-xl text-sm leading-8 text-[#c0cec5] sm:text-base">
              OWN YOUR MIND is built around thoughtful reading, personal
              perspectives and ideas that encourage growth. We believe
              different experiences can help readers discover new ways
              of looking at everyday life.
            </p>

            <p className="mt-5 max-w-xl text-sm leading-8 text-[#c0cec5] sm:text-base">
              We welcome contributors who care about originality, clarity
              and creating content that is genuinely useful to others.
              Your writing should inform, encourage reflection or introduce
              a fresh perspective.
            </p>
          </div>

          <div className="relative">
            <div className="absolute -inset-4 rounded-[34px] border border-white/10" />

            <div className="relative overflow-hidden rounded-[28px] border border-white/10 bg-[#244639] p-9 sm:p-12">
              <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full border border-white/10" />
              <div className="absolute -right-8 -top-8 h-40 w-40 rounded-full border border-white/10" />

              <div className="relative">
                <h3 className="mt-4 font-serif text-3xl leading-relaxed text-white sm:text-4xl">
                  A thoughtful story can introduce an idea, create
                  understanding and inspire a new perspective.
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

      {/* Contributor Guidelines */}
      <section
        id="submission-guidelines"
        className="px-6 py-24 lg:px-10 lg:py-32"
      >
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto mb-16 max-w-2xl text-center">
            <p className="text-[10px] font-bold tracking-[0.28em] text-[#a47b59]">
              CONTRIBUTOR GUIDELINES
            </p>

            <WebsiteHeading
              id="write-guidelines-heading"
              fallback="A few things to know before submitting."
              as="h2"
              className="mt-5 font-serif text-4xl font-medium text-[#104D45] sm:text-5xl"
            />

            <p className="mt-5 text-sm leading-7 text-[#87928b] sm:text-base">
              A helpful starting point for creating a contribution
              that fits the OWN YOUR MIND community.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {contributorSections.map((section) => (
              <article
                key={section.number}
                className="group relative overflow-hidden rounded-[26px] border border-[#e5e8df] bg-white p-8 transition-all duration-500 hover:-translate-y-2 hover:border-[#b7c9b9] hover:shadow-[0_22px_55px_rgba(34,49,44,0.08)] sm:p-10"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold tracking-[0.2em] text-[#a0aaa2]">
                    {section.number}
                  </span>
                </div>

                <h3 className="mt-9 font-serif text-2xl font-semibold text-[#104D45]">
                  {section.title}
                </h3>

                <p className="mt-4 text-sm leading-8 text-[#7c8981]">
                  {section.description}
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
              YOUR WORDS MATTER
            </p>

            <WebsiteHeading
              id="write-closing-heading"
              fallback="Ready to share your perspective?"
              as="h2"
              className="mt-5 font-serif text-4xl leading-tight text-[#104D45] sm:text-5xl"
            />

            <p className="mt-6 text-sm leading-8 text-[#718078]">
              Get in touch with our team to discuss your contribution
              and learn more about writing for OWN YOUR MIND.
            </p>

            <Link
              href="/contact"
              className="mt-9 inline-flex items-center gap-3 rounded-full bg-[#104D45] px-8 py-4 text-sm font-semibold text-white transition-all duration-300 hover:-translate-y-1 hover:bg-[#2c5646] hover:shadow-xl"
            >
              Contact Our Team
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}