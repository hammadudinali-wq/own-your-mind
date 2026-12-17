export type EditorialPageSlug = "about" | "write-for-us" | "privacy-policy";

export type EditorialPageSection = {
  heading: string;
  paragraphs: string[];
};

export type EditorialPageContent = {
  eyebrow: string;
  title: string;
  intro: string;
  sections: EditorialPageSection[];
  seoTitle: string;
  metaDescription: string;
  canonicalUrl: string;
};

export const EDITORIAL_PAGE_LABELS: Record<EditorialPageSlug, string> = {
  about: "About Us",
  "write-for-us": "Write for Us",
  "privacy-policy": "Privacy Policy",
};

export const DEFAULT_EDITORIAL_PAGES: Record<
  EditorialPageSlug,
  EditorialPageContent
> = {
  about: {
    seoTitle: "About Us | OWN YOUR MIND",
    metaDescription: "Learn about the mission, vision and approach of OWN YOUR MIND.",
    canonicalUrl: "https://ownyourminds.com/about",
    eyebrow: "OUR STORY · OUR PURPOSE",
    title: "A space to understand your mind.",
    intro:
      "OWN YOUR MIND shares thoughtful information about anxiety, mental health, therapy and personal experiences to help readers find clarity and a better understanding of themselves.",
    sections: [
      {
        heading: "Our Mission",
        paragraphs: [
          "Our mission is to make mental health information easier to understand and explore. We publish approachable guides about anxiety, common symptoms, treatment options and therapy, helping readers learn about subjects that can sometimes feel difficult to navigate.",
          "We aim to make room for informed conversations, useful resources and experiences that encourage understanding without judgement.",
        ],
      },
      {
        heading: "Our Vision",
        paragraphs: [
          "We want to build a thoughtful reading space where mental health information, personal stories and different perspectives can be explored with care.",
          "Our vision is a community where people can find accessible information, feel more informed about their options and approach their own experiences with greater awareness.",
        ],
      },
      {
        heading: "Our Approach",
        paragraphs: [
          "We bring together educational articles, information about symptoms and treatments, therapy-related topics, helpful resources and personal stories. We value clear language, respectful discussion and content that gives readers a useful starting point for further learning.",
          "Explore our [articles](/blogs) or [get in touch](/contact) if you would like to connect with OWN YOUR MIND.",
        ],
      },
    ],
  },

  "write-for-us": {
    seoTitle: "Mental Health Write for Us – Submit Your Guest Post | OwnYourMinds",
    metaDescription: "Looking for a mental health write for us page? OwnYourMinds accepts guest posts on anxiety, symptoms, therapy, and treatment. Read the rules and send your article.",
    canonicalUrl: "https://ownyourminds.com/write-for-us-mental-health",
    eyebrow: "YOUR STORY · YOUR VOICE",
    title: "Your story deserves to be heard.",
    intro:
      "We welcome thoughtful contributions and personal perspectives that help readers explore mental health, understand different experiences and discover useful ideas.",
    sections: [
      {
        heading: "Contributor Guidelines",
        paragraphs: [
          "Share original work written in your own voice. Keep your writing clear, respectful and easy to follow, with a meaningful title and well-organised paragraphs.",
          "Personal experiences should be shared voluntarily and with care. Avoid including private details about other people without their permission. Contributions should be respectful and should not present personal opinions as professional medical advice.",
        ],
      },
      {
        heading: "Topics We Cover",
        paragraphs: [
          "We are interested in useful, thoughtful writing related to anxiety, mental health, common symptoms, treatment options and therapy.",
          "We also welcome practical resources, self-awareness, personal growth, coping experiences and honest personal stories that may offer readers a new perspective.",
        ],
      },
      {
        heading: "Submission Details",
        paragraphs: [
          "To submit an idea, email us a short introduction, your proposed title and a brief outline of what you would like to write. You may also include a complete draft if it is ready.",
          "Please use the subject line **Story Submission** so our team can identify your email.",
          "[ownyourmindes@gmail.com](mailto:ownyourmindes@gmail.com?subject=Story%20Submission)",
          "Submissions are reviewed before editorial decisions are made. Sending an idea or draft does not guarantee publication.",
          "You can also read stories already shared by our community on the [Personal Stories](/personal-stories) page.",
        ],
      },
    ],
  },

  "privacy-policy": {
    seoTitle: "Privacy Policy | OWN YOUR MIND",
    metaDescription: "Learn how OWN YOUR MIND handles information and respects your privacy.",
    canonicalUrl: "https://ownyourminds.com/privacy-policy",
    eyebrow: "YOUR PRIVACY MATTERS",
    title: "Privacy, with peace of mind.",
    intro:
      "Your trust matters to us. This policy explains what information may be collected when you visit OWN YOUR MIND, how it may be used and the choices available to you.",
    sections: [
      {
        heading: "Information We Collect",
        paragraphs: [
          "We may collect information you choose to provide, such as your email address when subscribing to our newsletter or details you send through a contact form.",
          "Basic technical information, such as browser type, device information and website usage data, may also be collected where applicable through the services used to operate the website.",
        ],
      },
      {
        heading: "How We Use Your Information",
        paragraphs: [
          "Information may be used to operate and maintain website features, respond to enquiries, deliver newsletter updates when you subscribe, understand website performance and help protect our services from misuse.",
          "We use information for purposes related to providing and improving the website and its content.",
        ],
      },
      {
        heading: "Cookies and Analytics",
        paragraphs: [
          "Our website or the services used to operate it may use cookies and similar technologies for essential functionality, preferences, analytics or performance measurement, where applicable.",
          "Cookies are small files stored by your browser. You can review and manage cookie settings through your browser. Disabling certain cookies may affect how some website features work.",
        ],
      },
      {
        heading: "Third-Party Services",
        paragraphs: [
          "Some website features may rely on third-party providers, such as services used for hosting, forms, newsletters or website performance. These providers may process information according to their own privacy policies and terms.",
          "We encourage you to review the privacy information of any third-party service you choose to interact with.",
        ],
      },
      {
        heading: "Data Security and Retention",
        paragraphs: [
          "We take reasonable measures to protect information submitted through our website. However, no method of online transmission or electronic storage can be guaranteed to be completely secure.",
          "Information is retained only for as long as reasonably necessary for the purpose for which it was collected or as required by applicable law.",
        ],
      },
      {
        heading: "Your Choices and Rights",
        paragraphs: [
          "You may choose not to provide optional personal information. If you receive newsletter emails, you can use the unsubscribe option where provided.",
          "Depending on applicable law, you may have rights to request access to, correction of or deletion of personal information you have provided. You may contact us with questions or requests relating to your information.",
        ],
      },
      {
        heading: "Children's Privacy",
        paragraphs: [
          "Our website is not intended to knowingly collect personal information from children without appropriate consent where required by applicable law. If you believe a child has submitted personal information improperly, please contact us.",
        ],
      },
      {
        heading: "Changes to This Policy",
        paragraphs: [
          "We may update this Privacy Policy from time to time. Any changes will be published on this page with an updated revision date. We encourage visitors to review this page periodically.",
        ],
      },
      {
        heading: "Contact Us",
        paragraphs: [
          "If you have questions about this Privacy Policy or how information is handled, please reach out through our [contact page](/contact).",
          "[Contact OWN YOUR MIND](/contact)",
        ],
      },
    ],
  },
};

export function normalizeEditorialPageContent(
  value: unknown,
  slug: EditorialPageSlug,
): EditorialPageContent {
  const fallback = DEFAULT_EDITORIAL_PAGES[slug];

  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return fallback;
  }

  const data = value as Record<string, unknown>;

  const sections = Array.isArray(data.sections)
    ? data.sections.slice(0, 30).map((item) => {
        const section =
          item && typeof item === "object"
            ? (item as Record<string, unknown>)
            : {};

        return {
          heading:
            typeof section.heading === "string"
              ? section.heading.slice(0, 160)
              : "",
          paragraphs: Array.isArray(section.paragraphs)
            ? section.paragraphs
                .filter((paragraph): paragraph is string =>
                  typeof paragraph === "string",
                )
                .slice(0, 30)
                .map((paragraph) => paragraph.slice(0, 6000))
            : [],
        };
      })
    : fallback.sections;

  return {
    seoTitle: typeof data.seoTitle === "string" ? data.seoTitle.slice(0, 200) : fallback.seoTitle,
    metaDescription: typeof data.metaDescription === "string" ? data.metaDescription.slice(0, 320) : fallback.metaDescription,
    canonicalUrl: typeof data.canonicalUrl === "string" ? data.canonicalUrl.slice(0, 500) : fallback.canonicalUrl,
    eyebrow:
      typeof data.eyebrow === "string"
        ? data.eyebrow.slice(0, 160)
        : fallback.eyebrow,
    title:
      typeof data.title === "string"
        ? data.title.slice(0, 240)
        : fallback.title,
    intro:
      typeof data.intro === "string"
        ? data.intro.slice(0, 3000)
        : fallback.intro,
    sections,
  };
}
