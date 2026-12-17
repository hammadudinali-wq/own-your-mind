import { connection } from "next/server";
import WebsiteHeading from "@/components/site/WebsiteHeading";
import HomeNavbar from "@/components/site/HomeNavbar";
import Link from "next/link";
import { getPublicPageSeo } from "@/lib/public-page-seo";

export const instant = false;

export async function generateMetadata() {
  const seo = await getPublicPageSeo("privacy-policy");
  return {
    title: seo.title,
    description: seo.description,
    alternates: { canonical: seo.canonical },
  };
}

const introduction = [
  "Ownyour Minds is an independent informational website created to provide educational, research-based, and general information about mental health, anxiety, symptoms, therapy and treatments.",
  "We respect your privacy and your right to access accurate, clearly sourced information. For this reason, we aim to publish only correct information supported by trusted authors, official institutions, universities, medical journals, government sources, and other reliable references.",
  "This Privacy Policy applies only to this website. It does not apply to third-party websites, services, or organizations linked from our pages.",
];

const sections = [
  {
    number: "1.",
    title: "Our Commitment to Accurate Information",
    paragraphs: [
      "We respect the right of every visitor to receive clear, honest, and useful information.",
      "Our goal is to provide correct information based on publicly available and credible sources. Where possible, we include links to original sources, such as official university websites, medical journals and professional publications, government agencies, public archives, recognized professional organizations, obituaries and biographical records, and other trusted reference sources.",
      "We do not intentionally publish false, misleading or unverifiable information. If we identify an error, we will review the information and correct it when appropriate.",
      "However, information on this website is provided for general educational purposes only. Laws, research, historical records, and professional standards may change over time. Visitors should independently verify important information before relying on it.",
    ],
  },
  {
    number: "2.",
    title: "Information We Do Not Collect",
    paragraphs: [
      "We do not require visitors to create an account or provide personal information to read the content on this website.",
      "We do not intentionally collect, store, sell, rent, trade, or share personal information such as full name, email address, phone number, home address, date of birth, payment or banking information, government identification numbers, health information, photographs, private messages, or any other personal information.",
      "We do not use your personal information for advertising, profiling, behavioral tracking, or data sales.",
    ],
  },
  {
    number: "3.",
    title: "Automatic Technical Information",
    paragraphs: [
      "Even if you do not provide personal information, certain technical information may be automatically processed when you access a website. This can happen through your internet service provider, browser, hosting company, security tools, or third-party services.",
      "Depending on the services used by this website, technical information may include IP address, browser type and version, device type, operating system, pages visited, date and time of visit, referring website, approximate geographic location based on IP address, and basic website performance and security data.",
    ],
  },
  {
    number: "4.",
    title: "Cookies and Similar Technologies",
    paragraphs: [
      "This website does not use advertising cookies, tracking pixels, or behavioral profiling technologies.",
    ],
  },
  {
    number: "5.",
    title: "Third-Party Services",
    paragraphs: [
      "We may use third-party services to operate, protect, or improve this website. These may include a website hosting provider, domain provider, security or firewall service, analytics service, embedded video provider, or advertising network.",
      "These third parties may have their own privacy policies and may process limited technical data when you interact with our website. We encourage visitors to review the privacy policies of any third-party service before providing information to them.",
    ],
  },
  {
    number: "6.",
    title: "No Sale or Sharing of Personal Information",
    paragraphs: [
      "We do not sell, rent, trade, or share personal information for advertising, marketing, or profiling purposes.",
      "If we ever change this practice, we will update this Privacy Policy before the change takes effect.",
    ],
  },
  {
    number: "7.",
    title: "Children’s Privacy",
    paragraphs: [
      "This website is not directed to children under the age of 13.",
      "We do not knowingly collect personal information from children under 13. If you believe that a child has provided personal information through this website, please contact us via the Contact Us form, and we will take appropriate action.",
      "This approach reflects the purpose of the Children’s Online Privacy Protection Act (COPPA), a United States federal law designed to protect the online privacy of children under 13.",
    ],
  },
  {
    number: "8.",
    title: "Your Privacy Rights",
    paragraphs: [
      "We respect your right to privacy.",
      "Depending on where you live and the services used by this website, you may have rights regarding your personal information, including the right to ask what information is collected, request access to your personal information, request correction of inaccurate information, request deletion of your personal information, object to certain processing activities, withdraw consent where consent is required, and ask questions about this Privacy Policy.",
      "To make a privacy request, contact us at:",
      "David H. Rosen",
      "[Email Address]",
      "[Contact Page URL]",
      "We will respond to legitimate requests within a reasonable time and in accordance with applicable law.",
    ],
  },
  {
    number: "9.",
    title: "United States Privacy Laws",
    paragraphs: [
      "This website is operated in accordance with applicable privacy and consumer-protection principles in the United States.",
      "Relevant laws and frameworks may include the California Consumer Privacy Act (CCPA), as amended by the California Privacy Rights Act (CPRA), which gives qualifying California residents certain rights regarding personal information collected by covered businesses; the Children’s Online Privacy Protection Act (COPPA), which protects the online privacy of children under 13 in the United States; the Federal Trade Commission Act, which prohibits unfair or deceptive practices, including misleading statements about privacy and data practices; and state privacy laws that may apply depending on the visitor’s location and the website’s activities.",
      "We do not claim that this website is exempt from every privacy law. Instead, we follow a privacy-first approach: we avoid collecting personal data whenever possible, clearly disclose any data practices, and respond to privacy questions in good faith.",
    ],
  },
  {
    number: "10.",
    title: "European Economic Area and United Kingdom Visitors",
    paragraphs: [
      "If you access this website from the European Economic Area (EEA), the United Kingdom, or another jurisdiction with strong data-protection laws, please note that this website is operated from the United States, California.",
      "Under the General Data Protection Regulation (GDPR) and the UK GDPR, individuals generally have the right to be informed about how their personal data is used. This includes information about the purpose of processing, data retention, and third-party sharing.",
      "If you have a privacy request, contact us using the details provided in this Privacy Policy.",
    ],
  },
  {
    number: "11.",
    title: "Data Security",
    paragraphs: [
      "We take reasonable steps to protect this website and any information processed through it.",
      "However, no website, internet connection, or electronic system can be guaranteed to be completely secure. We cannot promise absolute security, but we aim to use reasonable technical and organizational measures to reduce risk.",
      "If you believe there is a security issue related to this website, please contact us via the contact us page form.",
    ],
  },
  {
    number: "12.",
    title: "External Links",
    paragraphs: [
      "This website may contain links to external websites, including universities, relevant medical sources, government websites, medical journals, archives, news organizations, and other trusted sources.",
      "We provide these links for research and educational purposes. We do not control external websites and are not responsible for their content, accuracy, privacy practices, or security.",
      "Before sharing personal information on another website, please review that website’s privacy policy.",
    ],
  },
  {
    number: "13.",
    title: "Intellectual Property and Content Use",
    paragraphs: [
      "Unless otherwise stated, the articles, text, layout, design, and original content on this website are owned by Ownyour Minds.",
      "You may read, share, and reference our content for personal, educational, or non-commercial purposes, provided that you give appropriate credit and link back to the original page where possible.",
      "External sources, quotations, images, and research materials remain the property of their respective owners. We use them only in accordance with fair use, licensing terms, or with appropriate attribution.",
    ],
  },
  {
    number: "14.",
    title: "Medical and Professional Disclaimer",
    paragraphs: [
      "The information on this website is provided for general educational and informational purposes only. It is not medical advice, diagnosis, treatment or a substitute for professional care.",
      "We do not provide personalised medical advice. Do not delay or avoid seeking professional medical advice because of something you read on this website.",
      "If you have a medical or mental-health concern, consult a qualified healthcare professional. In an emergency, contact your local emergency services immediately.",
    ],
  },
  {
    number: "15.",
    title: "Changes to This Privacy Policy",
    paragraphs: [
      "We may update this Privacy Policy from time to time to reflect changes in our website, services, technology, or applicable law.",
      "The “Last Updated” date at the top of this page will be changed whenever this policy is updated.",
      "Continued use of this website after an update means that you accept the updated Privacy Policy.",
    ],
  },
];

const closingSection = {
  number: "16.",
  title: "Contact Us",
  paragraphs: [
    "If you have questions, concerns, or requests related to this Privacy Policy, please contact us:",
    "Ownyour Minds",
    "[Contact Page URL]",
    "[Postal Address, optional]",
    "We appreciate your trust and are committed to providing clear information, respecting your privacy, and maintaining transparent website practices.",
  ],
};

function PolicyParagraph({ text }: { text: string }) {
  const parts = text.split("[Contact Page URL]");

  return (
    <p className="text-sm leading-8 !text-[#242d28] sm:text-base">
      {parts.map((part, index) => (
        <span key={index}>
          {part}
          {index < parts.length - 1 && (
            <Link
              href="/contact"
              className="text-[#468f93] no-underline transition-colors hover:text-[#37777b]"
            >
              https://ownyourminds.com/contact
            </Link>
          )}
        </span>
      ))}
    </p>
  );
}

export default async function PrivacyPolicyPage() {
  await connection();

  return (
    <main className="min-h-screen overflow-hidden bg-[#f6f5f0] text-[#173B32]">
      <HomeNavbar />

      {/* Hero */}
      <section className="relative overflow-hidden bg-[#154c39] px-6 pb-24 pt-24 lg:px-10 lg:pb-32 lg:pt-32">
        <div className="relative mx-auto max-w-7xl">
          <div className="mx-auto max-w-4xl text-center">
            <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-[#8ACFB4]/30 bg-[#8ACFB4]/10 px-5 py-2.5 text-[10px] font-bold tracking-[0.24em] text-[#8ACFB4] shadow-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-[#F27D68]" />
              PRIVACY · TRANSPARENCY · TRUST
            </div>

            <WebsiteHeading
              id="privacy-policy-title"
              fallback="PRIVACY POLICY"
              as="h1"
              className="font-serif text-5xl font-medium leading-[1.13] tracking-tight text-[#f6f5f0] sm:text-6xl lg:text-8xl"
            />

            <p className="mx-auto mt-10 max-w-2xl text-base leading-8 !text-[#f5f4ee] sm:text-lg">
              Welcome to ownyourminds. This Privacy Policy explains how we handle information when you visit ownyourminds.com.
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
      <section className="bg-[#f6f5f0] px-6 py-24 text-[#173B32] lg:px-10 lg:py-32">
        <div className="mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-2 lg:gap-24">
          <div>
            <p className="text-[10px] font-bold tracking-[0.28em] text-[#76583f]">
              OUR APPROACH TO PRIVACY
            </p>

            <WebsiteHeading
              id="privacy-attention"
              fallback="Our Commitment to Accurate Information"
              as="h2"
              className="mt-6 font-serif text-4xl leading-tight sm:text-5xl lg:text-6xl"
            />

            <div className="mt-8 h-[2px] w-20 rounded-full bg-[#F27D68]" />

            <div className="mt-8 space-y-5">
              {introduction.slice(0, 2).map((paragraph) => (
                <p
                  key={paragraph}
                  className="max-w-xl text-sm leading-8 !text-[#242d28] sm:text-base"
                >
                  {paragraph}
                </p>
              ))}
            </div>
          </div>

          <div className="relative">
            <div className="pointer-events-none absolute -inset-4 rounded-[34px] border-0" />

            <div className="relative overflow-hidden rounded-[28px] border-0 bg-[#244639] p-9 shadow-none ring-0 sm:p-12">
              <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full border border-white/10" />
              <div className="absolute -right-8 -top-8 h-40 w-40 rounded-full border border-white/10" />

              <div className="relative">
                <p className="mt-4 text-sm leading-8 !text-[#f5f4ee] sm:text-base">
                  {introduction[2]}
                </p>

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

      {/* Privacy Principles */}
      <section className="px-6 py-24 lg:px-10 lg:py-32">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto mb-16 max-w-2xl text-center">
            <p className="text-[10px] font-bold tracking-[0.28em] text-[#76583f]">
              UNDERSTANDING YOUR PRIVACY
            </p>

            <WebsiteHeading
              id="privacy-principles"
              fallback="The essentials, clearly explained."
              as="h2"
              className="mt-5 font-serif text-4xl font-medium text-[#104D45] sm:text-5xl"
            />

            <p className="mt-5 text-sm leading-7 text-[#242d28] sm:text-base">
              A simple overview of the information we may handle and the choices available to you.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {sections.map((section) => (
              <article
                key={section.number}
                className="group relative overflow-hidden rounded-[26px] border border-[#e5e8df] bg-white p-8 transition-all duration-500 hover:-translate-y-2 hover:border-[#b7c9b9] hover:shadow-[0_22px_55px_rgba(34,49,44,0.08)] sm:p-10"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold tracking-[0.2em] text-[#526157]">
                    {section.number}
                  </span>
                </div>

                <h3 className="mt-9 font-serif text-2xl font-semibold text-[#104D45]">
                  {section.title}
                </h3>

                <div className="mt-4 space-y-4">
                  {section.paragraphs.map((paragraph, index) => (
                    <PolicyParagraph
                      key={`${section.number}-${index}`}
                      text={paragraph}
                    />
                  ))}
                </div>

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
              fallback="Contact Us"
              as="h2"
              className="mt-5 font-serif text-4xl leading-tight text-[#104D45] sm:text-5xl"
            />

            <div className="mt-6 space-y-4 text-left">
              {closingSection.paragraphs.map((paragraph, index) => (
                <PolicyParagraph
                  key={`closing-${index}`}
                  text={paragraph}
                />
              ))}
            </div>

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
