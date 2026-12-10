import { connection } from "next/server";
import WebsiteHeading from "@/components/site/WebsiteHeading";
import HomeNavbar from "@/components/site/HomeNavbar";
import Link from "next/link";

const sections = [
  {
    number: "01",
    title: "Information We Collect",
    description:
      "When you visit our website or contact us, we may receive information you choose to provide, such as your name, email address and message. Basic technical information, including browser type and pages visited, may also be collected.",
  },
  {
    number: "02",
    title: "How Information Is Used",
    description:
      "We may use information to respond to enquiries, maintain our website, understand how visitors interact with our content, improve the browsing experience and help protect our services.",
  },
  {
    number: "03",
    title: "Your Privacy Choices",
    description:
      "You can contact us with questions about your personal information. Depending on applicable law, you may also be able to request access, correction or deletion of certain information.",
  },
];

export const instant = false;

export const metadata = {
  title: "Privacy Policy | OWN YOUR MIND",
  description:
    "Learn how OWN YOUR MIND handles information and respects your privacy.",
};

export default async function PrivacyPolicyPage() {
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
              PRIVACY · TRANSPARENCY · TRUST
            </div>

            <WebsiteHeading
              id="privacy-policy-title"
              fallback="Your privacy matters to us."
              as="h1"
              className="font-serif text-5xl font-medium leading-[1.13] tracking-tight text-[#F7F3E8] sm:text-6xl lg:text-8xl"
            />

            <p className="mx-auto mt-10 max-w-2xl text-base leading-8 text-[#F7F3E8]/75 sm:text-lg">
              Your trust is important to us. This Privacy Policy explains
              what information may be collected when you use OWN YOUR MIND
              and how that information may be handled.
            </p>

            <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
              <Link
                href="/blogs"
                className="rounded-full border border-[#8ACFB4]/35 bg-[#154c39] px-8 py-4 text-sm font-semibold text-[#fafaf7] shadow-none transition-all duration-300 hover:-translate-y-1 hover:bg-[#1c5b4b]"
              >
                Explore Our Blogs
              </Link>

              <Link
                href="/contact"
                className="rounded-full border border-transparent bg-[#e3ede7] px-8 py-4 text-sm font-semibold text-[#154c39] shadow-none transition-all duration-300 hover:-translate-y-1 hover:bg-[#d3e3d9]"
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
              OUR APPROACH TO PRIVACY
            </p>

            <WebsiteHeading
              id="privacy-attention"
              fallback="Your information deserves thoughtful care."
              as="h2"
              className="mt-6 font-serif text-4xl leading-tight sm:text-5xl lg:text-6xl"
            />

            <div className="mt-8 h-[2px] w-20 rounded-full bg-[#F27D68]" />

            <p className="mt-8 max-w-xl text-sm leading-8 text-[#c0cec5] sm:text-base">
              OWN YOUR MIND is a place for thoughtful reading and meaningful
              perspectives. When you visit our website, we may process
              limited information to make the website work, understand its
              usage and respond when you reach out to us.
            </p>

            <p className="mt-5 max-w-xl text-sm leading-8 text-[#c0cec5] sm:text-base">
              We aim to handle information responsibly, use it for
              appropriate website purposes and be transparent about the
              practices described in this policy.
            </p>
          </div>

          <div className="relative">
            <div className="absolute -inset-4 rounded-[34px] border border-white/10" />

            <div className="relative overflow-hidden rounded-[28px] border border-white/10 bg-[#244639] p-9 sm:p-12">
              <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full border border-white/10" />
              <div className="absolute -right-8 -top-8 h-40 w-40 rounded-full border border-white/10" />

              <div className="relative">
                <h3 className="mt-4 font-serif text-3xl leading-relaxed text-white sm:text-4xl">
                  Transparency builds trust. Respecting your privacy is
                  part of that responsibility.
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

      {/* Privacy Principles */}
      <section className="px-6 py-24 lg:px-10 lg:py-32">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto mb-16 max-w-2xl text-center">
            <p className="text-[10px] font-bold tracking-[0.28em] text-[#a47b59]">
              UNDERSTANDING YOUR PRIVACY
            </p>

            <WebsiteHeading
              id="privacy-principles"
              fallback="The essentials, clearly explained."
              as="h2"
              className="mt-5 font-serif text-4xl font-medium text-[#104D45] sm:text-5xl"
            />

            <p className="mt-5 text-sm leading-7 text-[#87928b] sm:text-base">
              A simple overview of the information we may handle and
              the choices available to you.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {sections.map((section) => (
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
              NEED MORE INFORMATION?
            </p>

            <WebsiteHeading
              id="privacy-contact"
              fallback="We're here to answer your questions."
              as="h2"
              className="mt-5 font-serif text-4xl leading-tight text-[#104D45] sm:text-5xl"
            />

            <p className="mt-6 text-sm leading-8 text-[#718078]">
              If you have questions about this Privacy Policy or how
              information is handled, please get in touch with us.
            </p>

            <Link
              href="/contact"
              className="mt-9 inline-flex items-center gap-3 rounded-full bg-[#104D45] px-8 py-4 text-sm font-semibold text-white transition-all duration-300 hover:-translate-y-1 hover:bg-[#2c5646] hover:shadow-xl"
            >
              Get in Touch
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}