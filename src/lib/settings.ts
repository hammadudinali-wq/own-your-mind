import "server-only";

import { cacheLife, cacheTag } from "next/cache";
import { adminDb } from "@/lib/firebase-admin";

export type SiteSettings = {
  siteName: string;
  tagline: string;
  description: string;
  contactEmail: string;
  canonicalBaseUrl: string;
  googleAnalyticsId: string;
  googleSearchConsoleVerification: string;
  seoTitle: string;
  seoDescription: string;
  facebook: string;
  instagram: string;
  x: string;
  youtube: string;
  linkedin: string;
  pinterest: string;
  podcastSpotify: string;
  podcastApple: string;
  webinarFacebook: string;
  webinarYouTube: string;
};

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  siteName: "OWN YOUR MIND",
  tagline: "Calm reads for restless minds",
  description:
    "Blogs, stories, quizzes and resources for mental and emotional wellbeing.",
  contactEmail: "",
  canonicalBaseUrl: "https://own-your-mind.vercel.app",
  googleAnalyticsId: "",
  googleSearchConsoleVerification: "",
  seoTitle: "OWN YOUR MIND | Calm Reads for Restless Minds",
  seoDescription:
    "Blogs, stories, quizzes and resources for mental and emotional wellbeing. Calm reads for restless minds.",
  facebook: "https://www.facebook.com/ownyourminds",
  instagram: "https://www.instagram.com/ownyourmindes/",
  x: "",
  youtube: "",
  linkedin: "",
  pinterest: "https://www.pinterest.com/ownyourminds/",
  podcastSpotify: "",
  podcastApple: "",
  webinarFacebook: "",
  webinarYouTube: "",
};

function normalizeCanonicalBaseUrl(value: unknown): string {
  if (typeof value !== "string" || !value.trim()) {
    return DEFAULT_SITE_SETTINGS.canonicalBaseUrl;
  }

  try {
    const url = new URL(value.trim());

    if (
      url.protocol !== "https:" ||
      url.pathname !== "/" ||
      url.search ||
      url.hash ||
      url.username ||
      url.password
    ) {
      return DEFAULT_SITE_SETTINGS.canonicalBaseUrl;
    }

    return url.origin;
  } catch {
    return DEFAULT_SITE_SETTINGS.canonicalBaseUrl;
  }
}
export async function getSiteSettings(): Promise<SiteSettings> {
  "use cache";
  cacheLife("hours");
  cacheTag("site-settings");

  try {
    const snapshot = await adminDb
      .collection("settings")
      .doc("site")
      .get();

    const data = snapshot.exists ? snapshot.data() : undefined;

    if (!data) {
      return DEFAULT_SITE_SETTINGS;
    }

    return {
      siteName:
        typeof data.siteName === "string" && data.siteName.trim()
          ? data.siteName.trim()
          : DEFAULT_SITE_SETTINGS.siteName,

      tagline:
        typeof data.tagline === "string"
          ? data.tagline
          : DEFAULT_SITE_SETTINGS.tagline,

      description:
        typeof data.description === "string"
          ? data.description
          : DEFAULT_SITE_SETTINGS.description,

      canonicalBaseUrl: normalizeCanonicalBaseUrl(data.canonicalBaseUrl),

      googleAnalyticsId:
        typeof data.googleAnalyticsId === "string" &&
        /^G-[A-Z0-9]+$/i.test(data.googleAnalyticsId.trim())
          ? data.googleAnalyticsId.trim()
          : DEFAULT_SITE_SETTINGS.googleAnalyticsId,

      googleSearchConsoleVerification:
        typeof data.googleSearchConsoleVerification === "string"
          ? data.googleSearchConsoleVerification.trim().slice(0, 200)
          : DEFAULT_SITE_SETTINGS.googleSearchConsoleVerification,

      contactEmail:
        typeof data.contactEmail === "string"
          ? data.contactEmail
          : DEFAULT_SITE_SETTINGS.contactEmail,

      seoTitle:
        typeof data.seoTitle === "string" && data.seoTitle.trim()
          ? data.seoTitle.trim()
          : DEFAULT_SITE_SETTINGS.seoTitle,

      seoDescription:
        typeof data.seoDescription === "string" && data.seoDescription.trim()
          ? data.seoDescription.trim()
          : DEFAULT_SITE_SETTINGS.seoDescription,

      facebook:
        typeof data.facebook === "string"
          ? data.facebook
          : DEFAULT_SITE_SETTINGS.facebook,

      instagram:
        typeof data.instagram === "string"
          ? data.instagram
          : DEFAULT_SITE_SETTINGS.instagram,

      x:
        typeof data.x === "string"
          ? data.x
          : DEFAULT_SITE_SETTINGS.x,

      youtube:
        typeof data.youtube === "string"
          ? data.youtube
          : DEFAULT_SITE_SETTINGS.youtube,

      linkedin:
        typeof data.linkedin === "string"
          ? data.linkedin
          : DEFAULT_SITE_SETTINGS.linkedin,

      pinterest:
        typeof data.pinterest === "string"
          ? data.pinterest
          : DEFAULT_SITE_SETTINGS.pinterest,

      podcastSpotify:
        typeof data.podcastSpotify === "string"
          ? data.podcastSpotify
          : DEFAULT_SITE_SETTINGS.podcastSpotify,

      podcastApple:
        typeof data.podcastApple === "string"
          ? data.podcastApple
          : DEFAULT_SITE_SETTINGS.podcastApple,

      webinarFacebook:
        typeof data.webinarFacebook === "string"
          ? data.webinarFacebook
          : DEFAULT_SITE_SETTINGS.webinarFacebook,

      webinarYouTube:
        typeof data.webinarYouTube === "string"
          ? data.webinarYouTube
          : DEFAULT_SITE_SETTINGS.webinarYouTube,
    };
  } catch (error) {
    console.error("Unable to load site settings:", error);
    return DEFAULT_SITE_SETTINGS;
  }
}