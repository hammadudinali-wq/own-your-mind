import { connection } from "next/server";
import HomeNavbar from "@/components/site/HomeNavbar";
import WebsiteHeading from "@/components/site/WebsiteHeading";
import Link from "next/link";

export const instant = false;

export const metadata = {
  title: "Mental Health Write for Us – Submit Your Guest Post | OwnYourMinds",
  description:
    "Looking for a mental health write for us page? OwnYourMinds accepts guest posts on anxiety, symptoms, therapy, and treatment. Read the rules and send your article.",
  alternates: {
    canonical: "https://ownyourminds.com/write-for-us-mental-health",
  },
};

const topics = [
  "Anxiety: panic, social anxiety, generalized anxiety, phobias, and everyday worry.",
  "Symptoms: early signs, physical effects, sleep changes, mood shifts, and when to seek help.",
  "Therapy: CBT, talk therapy, online counseling, what a first session looks like, and how to find a therapist.",
  "Treatment: medication basics, lifestyle support, recovery plans, and long-term care.",
];

const benefits = [
  "Your article reaches readers who are searching for help right now.",
  "Your name, short bio, and credentials appear with your post.",
  "You help reduce stigma with clear, honest information.",
  "You build a published record in a growing mental health niche.",
  "Your work is edited with care and presented cleanly, with proper headings and layout.",
  "Your article stays on a focused site, so it is not buried among unrelated topics.",
];

const examples = [
  "How to tell normal stress from an anxiety disorder",
  "Physical symptoms of anxiety that people often miss",
  "What happens in the first three therapy sessions",
  "How cognitive behavioral therapy works, in plain terms",
  "Questions to ask before starting treatment",
  "How to support a family member who is struggling",
  "Sleep, diet, and exercise as part of a care plan",
  "Signs that it may be time to change therapists",
];

const guidelines = [
  {
    title: "100% unique content.",
    text: "Your article must be your own work. It cannot be copied, spun, or published elsewhere. We run a plagiarism check on every submission.",
  },
  {
    title: "Written by a person.",
    text: "Write from real knowledge or experience. We do not accept text produced mainly by software.",
  },
  {
    title: "Length of 800 to 2,000 words.",
    text: "Cover the topic fully and skip the filler.",
  },
  {
    title: "One unique image.",
    text: "Include one original image that you own or have permission to use. It cannot be copied from another site. Send it as a JPG or PNG, with a short alt text.",
  },
  {
    title: "Only 2 do-follow links.",
    text: "You may include up to two do-follow links in the article. They should point to trusted, relevant sources, or one may point to your own professional site. Any extra links will be removed or changed to no-follow.",
  },
  {
    title: "Follow E-E-A-T.",
    text: "Show experience, expertise, authority and trust. Share your credentials. Back your claims with sources such as peer-reviewed studies, the WHO, the NIMH, or the APA.",
  },
  {
    title: "Make it SEO friendly.",
    text: "Use one clear main keyword, a helpful title, short paragraphs, and H2 and H3 headings. Add bullet points where they help. Write for readers first, and search engines second.",
  },
  {
    title: "No promotion.",
    text: "We do not publish ads or sales pitches for clinics, apps, or products.",
  },
  {
    title: "Be safe and kind.",
    text: "Do not give personal diagnoses or promise cures. Use respectful language. If a topic involves self-harm, follow safe messaging guidelines.",
  },
  {
    title: "Use a clear format.",
    text: "Send your article as a Google Doc or Word file.",
  },
];

const steps = [
  "Pick a topic from our four categories.",
  "Send us a short pitch or the full article by email.",
  "Attach your unique image and a 2–3 line author bio.",
  "Wait for our reply.",
];

const sectionClass =
  "mx-auto max-w-4xl px-6 py-14 sm:py-16";

const headingClass =
  "font-serif text-3xl font-semibold leading-tight text-[#11473A] sm:text-4xl";

const paragraphClass =
  "mt-5 text-[15px] leading-8 !text-[#242d28] sm:text-base";

const listClass =
  "mt-5 list-disc space-y-3 pl-6 text-[15px] leading-8 !text-[#242d28] sm:text-base";

export default async function WriteForUsMentalHealthPage() {
  await connection();

  return (
    <main className="min-h-screen overflow-hidden bg-[#f6f5f0] text-[#173B32]">
      <HomeNavbar />

      {/* Hero */}
      <section className="relative overflow-hidden bg-[#154c39] px-6 pb-24 pt-24 lg:px-10 lg:pb-32 lg:pt-32">
        <div className="relative mx-auto max-w-7xl">
          <div className="mx-auto max-w-4xl text-center">
            <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-[#8ACFB4]/30 bg-[#8ACFB4]/10 px-5 py-2.5 text-[10px] font-bold tracking-[0.24em] text-[#8ACFB4]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#F27D68]" />
              OWN YOUR MIND
            </div>

            <WebsiteHeading
              id="write-for-us-title"
              fallback="Mental Health Write for Us"
              as="h1"
              className="font-serif text-5xl font-medium leading-[1.13] tracking-tight text-[#f6f5f0] sm:text-6xl lg:text-8xl"
            />

            <p className="mx-auto mt-10 max-w-2xl text-base leading-8 !text-[#f5f4ee] sm:text-lg">
              Share careful, honest work that helps readers better understand mental health.
            </p>

            <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
              <Link
                href="#submission-guidelines"
                className="rounded-full border border-[#8ACFB4]/35 bg-[#e3ede7] px-8 py-4 text-sm font-semibold text-[#154c39] transition-all duration-300 hover:-translate-y-1 hover:bg-[#d3e3d9]"
              >
                Read Guest Post Guidelines
              </Link>

              <Link
                href="#how-to-submit"
                className="rounded-full border border-[#8ACFB4]/35 bg-[#154c39] px-8 py-4 text-sm font-semibold text-[#fafaf7] transition-all duration-300 hover:-translate-y-1 hover:bg-[#1c5b4b]"
              >
                How to Submit Your Article
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Editorial Statement */}
      <section className="bg-[#f6f5f0] px-6 py-24 text-[#173B32] lg:px-10 lg:py-32">
        <div className="mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-2 lg:gap-24">
          <div>
            <p className="text-[10px] font-bold tracking-[0.28em] text-[#76583f]">
              WRITE · SHARE · INSPIRE
            </p>

            <WebsiteHeading
              id="write-for-us-introduction"
              fallback="Share Your Voice With Us"
              as="h2"
              className="mt-6 font-serif text-4xl leading-tight text-[#104D45] sm:text-5xl lg:text-6xl"
            />

            <div className="mt-8 h-[2px] w-20 rounded-full bg-[#F27D68]" />

            <div className="mt-8 space-y-5">
              <p className="max-w-xl text-sm leading-8 !text-[#242d28] sm:text-base">
                Many people look up their symptoms late at night, hoping for a clear answer. They want to know why their chest feels tight, why they can&apos;t sleep, or whether therapy could help. The pages they find are often vague or cold, and some are simply wrong. OwnYourMinds exists to change that.
              </p>

              <p className="max-w-xl text-sm leading-8 !text-[#242d28] sm:text-base">
                If you care about this topic, our mental health write for us page is your chance to reach those readers. We accept guest posts from therapists, counselors, psychologists, psychiatrists, researchers, and experienced writers. People who search for &quot;write for us mental health&quot; are looking for the same thing: a place that publishes careful, honest work. Send us a useful article, and we will review it fairly.
              </p>
            </div>
          </div>

          <div className="relative">
            <div className="pointer-events-none absolute -inset-4 rounded-[34px] border-0" />

            <div className="relative overflow-hidden rounded-[28px] border-0 bg-[#244639] p-9 shadow-none ring-0 sm:p-12">
              <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full border border-white/10" />
              <div className="absolute -right-8 -top-8 h-40 w-40 rounded-full border border-white/10" />

              <div className="relative">
                <p className="text-[10px] font-bold tracking-[0.28em] text-[#8ACFB4]">
                  ABOUT OWN YOUR MIND
                </p>

                <h3 className="mt-6 font-serif text-3xl font-semibold leading-tight text-[#f6f5f0] sm:text-4xl">
                  About OwnYourMinds
                </h3>

                <div className="mt-6 h-[2px] w-16 rounded-full bg-[#d8c39e]" />

                <div className="mt-7 space-y-5">
                  <p className="text-sm leading-8 !text-[#f5f4ee] sm:text-base">
                    OwnYourMinds is a mental health website. We write about the things people find hard to say out loud. Our readers are students, parents, workers, and caregivers. Some have a new diagnosis, and some only suspect that something is wrong. We want each of them to leave a page feeling calmer and better informed.
                  </p>

                  <p className="text-sm leading-8 !text-[#f5f4ee] sm:text-base">
                    We keep our language simple. A reader in distress should not need a dictionary. When a clinical term is needed, we explain it in plain words. We also care about accuracy, because poor advice on this subject can do real harm.
                  </p>

                  <p className="text-sm font-semibold leading-8 !text-[#f5f4ee] sm:text-base">
                    Our content sits in four main categories:
                  </p>

                  <ul className="list-disc space-y-3 pl-5 text-sm leading-7 !text-[#f5f4ee] sm:text-base">
                    {topics.map((topic) => (
                      <li key={topic}>{topic}</li>
                    ))}
                  </ul>
                </div>

                <div className="mt-10 flex items-center gap-4">
                  <div className="h-px w-12 bg-[#d8c39e]" />
                  <p className="text-[10px] font-bold tracking-[0.25em] text-[#e6dfd1]">
                    OWN YOUR MIND
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Editorial Content */}
      <section className="px-6 py-24 lg:px-10 lg:py-32">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto mb-16 max-w-2xl text-center">
            <p className="text-[10px] font-bold tracking-[0.28em] text-[#76583f]">
              CONTRIBUTOR INFORMATION
            </p>

            <WebsiteHeading
              id="write-for-us-contributor-information"
              fallback="Everything you need to contribute."
              as="h2"
              className="mt-5 font-serif text-4xl font-medium text-[#104D45] sm:text-5xl"
            />

            <p className="mt-5 text-sm leading-7 !text-[#242d28] sm:text-base">
              A clear guide to the topics, standards, and submission process for contributing to OwnYourMinds.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {/* Who Can Contribute */}
            <article className="group relative overflow-hidden rounded-[26px] border border-[#e5e8df] bg-white p-8 transition-all duration-500 hover:-translate-y-2 hover:border-[#b7c9b9] hover:shadow-[0_22px_55px_rgba(34,49,44,0.08)] sm:p-10">
              <span className="text-xs font-bold tracking-[0.2em] text-[#526157]">01.</span>
              <h3 className="mt-9 font-serif text-2xl font-semibold text-[#104D45]">
                Who Can Contribute
              </h3>
              <p className="mt-5 text-sm leading-8 !text-[#242d28] sm:text-base">
                We welcome licensed professionals first. That includes psychologists, psychiatrists, counselors, social workers and psychotherapists. We also accept posts from health researchers, nurses, and writers with solid experience in mental health. People with lived experience are welcome too, as long as the piece is accurate, careful, and well-sourced. If you are not a clinician, tell us how you know the subject.
              </p>
              <div className="mt-8 h-[2px] w-10 rounded-full bg-[#d7b18d] transition-all duration-500 group-hover:w-20" />
            </article>

            {/* Why Write for Us */}
            <article className="group relative overflow-hidden rounded-[26px] border border-[#e5e8df] bg-white p-8 transition-all duration-500 hover:-translate-y-2 hover:border-[#b7c9b9] hover:shadow-[0_22px_55px_rgba(34,49,44,0.08)] sm:p-10">
              <span className="text-xs font-bold tracking-[0.2em] text-[#526157]">02.</span>
              <h3 className="mt-9 font-serif text-2xl font-semibold text-[#104D45]">
                Why Write for Us on Mental Health?
              </h3>
              <p className="mt-5 text-sm leading-8 !text-[#242d28] sm:text-base">
                A Write for Us health post on our site gives you more than a link. It gives you a place in front of people who are actively looking for answers.
              </p>
              <ul className="mt-5 list-disc space-y-3 pl-6 text-sm leading-8 !text-[#242d28] sm:text-base">
                {benefits.map((benefit) => <li key={benefit}>{benefit}</li>)}
              </ul>
              <div className="mt-8 h-[2px] w-10 rounded-full bg-[#d7b18d] transition-all duration-500 group-hover:w-20" />
            </article>

            {/* Topics We Accept */}
            <article className="group relative overflow-hidden rounded-[26px] border border-[#e5e8df] bg-white p-8 transition-all duration-500 hover:-translate-y-2 hover:border-[#b7c9b9] hover:shadow-[0_22px_55px_rgba(34,49,44,0.08)] sm:p-10">
              <span className="text-xs font-bold tracking-[0.2em] text-[#526157]">03.</span>
              <h3 className="mt-9 font-serif text-2xl font-semibold text-[#104D45]">
                Topics We Accept
              </h3>
              <p className="mt-5 text-sm leading-8 !text-[#242d28] sm:text-base">
                We welcome pitches that fit our four categories. Some examples:
              </p>
              <ul className="mt-5 list-disc space-y-3 pl-6 text-sm leading-8 !text-[#242d28] sm:text-base">
                {examples.map((example) => <li key={example}>{example}</li>)}
              </ul>
              <p className="mt-5 text-sm leading-8 !text-[#242d28] sm:text-base">
                Check our site first. If we have already covered your topic, bring a new angle, fresh experience, or better evidence.
              </p>
              <div className="mt-8 h-[2px] w-10 rounded-full bg-[#d7b18d] transition-all duration-500 group-hover:w-20" />
            </article>

            {/* Guest Post Guidelines */}
            <article
              id="submission-guidelines"
              className="group relative overflow-hidden rounded-[26px] border border-[#e5e8df] bg-white p-8 transition-all duration-500 hover:-translate-y-2 hover:border-[#b7c9b9] hover:shadow-[0_22px_55px_rgba(34,49,44,0.08)] sm:p-10 md:col-span-2 lg:col-span-3"
            >
              <span className="text-xs font-bold tracking-[0.2em] text-[#526157]">04.</span>
              <h3 className="mt-9 font-serif text-2xl font-semibold text-[#104D45]">
                Guest Post Guidelines
              </h3>
              <p className="mt-5 text-sm leading-8 !text-[#242d28] sm:text-base">
                Please read every rule before you write. Posts that ignore them will be declined.
              </p>
              <div className="mt-7 grid gap-x-10 gap-y-6 md:grid-cols-2">
                {guidelines.map((guideline, index) => (
                  <div key={guideline.title} className="border-b border-[#e5e8df] pb-5">
                    <p className="text-xs font-bold tracking-[0.16em] text-[#76583f]">
                      {String(index + 1).padStart(2, "0")}
                    </p>
                    <h4 className="mt-3 font-serif text-xl font-semibold text-[#104D45]">
                      {guideline.title}
                    </h4>
                    <p className="mt-3 text-sm leading-8 !text-[#242d28] sm:text-base">
                      {guideline.text}
                    </p>
                  </div>
                ))}
              </div>
              <div className="mt-8 h-[2px] w-10 rounded-full bg-[#d7b18d] transition-all duration-500 group-hover:w-20" />
            </article>

            {/* How We Review Submissions */}
            <article className="group relative overflow-hidden rounded-[26px] border border-[#e5e8df] bg-white p-8 transition-all duration-500 hover:-translate-y-2 hover:border-[#b7c9b9] hover:shadow-[0_22px_55px_rgba(34,49,44,0.08)] sm:p-10 md:col-span-2 lg:col-span-3">
              <span className="text-xs font-bold tracking-[0.2em] text-[#526157]">05.</span>
              <h3 className="mt-9 font-serif text-2xl font-semibold text-[#104D45]">
                How We Review Submissions
              </h3>
              <p className="mt-5 text-sm leading-8 !text-[#242d28] sm:text-base">
                We do not publish articles on the day we receive them. First, an editor checks the topic, originality, structure, and sources. If something needs work, we tell you what to fix and why. Most posts can be revised and resubmitted. Once the article is approved, we edit and format it, then publish it with your byline and bio.
              </p>
              <div className="mt-8 h-[2px] w-10 rounded-full bg-[#d7b18d] transition-all duration-500 group-hover:w-20" />
            </article>

            {/* How to Submit */}
            <article
              id="how-to-submit"
              className="group relative overflow-hidden rounded-[26px] border border-[#e5e8df] bg-white p-8 transition-all duration-500 hover:-translate-y-2 hover:border-[#b7c9b9] hover:shadow-[0_22px_55px_rgba(34,49,44,0.08)] sm:p-10 md:col-span-2 lg:col-span-3"
            >
              <span className="text-xs font-bold tracking-[0.2em] text-[#526157]">06.</span>
              <h3 className="mt-9 font-serif text-2xl font-semibold text-[#104D45]">
                How to Submit Your Article
              </h3>
              <ol className="mt-5 list-decimal space-y-3 pl-6 text-sm leading-8 !text-[#242d28] sm:text-base">
                {steps.map((step) => <li key={step}>{step}</li>)}
              </ol>
              <p className="mt-7 text-sm leading-8 !text-[#242d28] sm:text-base">
                Email:{" "}
                <a
                  href="mailto:ownyourmindes@gmail.com"
                  className="font-semibold text-[#468f93] no-underline transition-colors hover:text-[#37777b]"
                >
                  ownyourmindes@gmail.com
                </a>
              </p>
              <p className="mt-4 text-sm leading-8 !text-[#242d28] sm:text-base">
                Subject line: Write for Us – [Your Topic] – [Your Name]
              </p>
              <p className="mt-4 text-sm leading-8 !text-[#242d28] sm:text-base">
                We aim to reply within a few working days.
              </p>
              <div className="mt-8 h-[2px] w-10 rounded-full bg-[#d7b18d] transition-all duration-500 group-hover:w-20" />
            </article>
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
              WRITE · SHARE · INSPIRE
            </p>

            <WebsiteHeading
              id="write-for-us-closing"
              fallback="Ready to Share Your Voice?"
              as="h2"
              className="mt-5 font-serif text-4xl leading-tight text-[#104D45] sm:text-5xl"
            />

            <div className="mt-6 space-y-4 text-left">
              <p className="text-sm leading-8 !text-[#242d28] sm:text-base">
                If you have been searching for a place to submit a mental health guest post, we would like to read yours. Send your pitch to{" "}
                <a
                  href="mailto:ownyourmindes@gmail.com"
                  className="font-semibold text-[#468f93] no-underline transition-colors hover:text-[#37777b]"
                >
                  ownyourmindes@gmail.com
                </a>
                , and help us make mental health information easier to find and easier to trust.
              </p>

              <p className="text-sm leading-8 !text-[#242d28] sm:text-base">
                If you are in crisis, please contact your local emergency service or a crisis helpline right away.
              </p>
            </div>

            <a
              href="mailto:ownyourmindes@gmail.com"
              className="mt-9 inline-flex items-center gap-3 rounded-full bg-[#104D45] px-8 py-4 text-sm font-semibold text-white transition-all duration-300 hover:-translate-y-1 hover:bg-[#2c5646]"
            >
              Email Your Submission
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}