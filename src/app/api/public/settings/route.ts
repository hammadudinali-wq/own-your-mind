import { NextResponse } from "next/server";
import { connection } from "next/server";
import { adminDb } from "@/lib/firebase-admin";
import { DEFAULT_SITE_SETTINGS } from "@/lib/settings";

export async function GET() {
  await connection();

  try {
    const snapshot = await adminDb
      .collection("settings")
      .doc("site")
      .get();

    const data = snapshot.exists ? snapshot.data() : undefined;

    const settings = {
      siteName:
        typeof data?.siteName === "string" && data.siteName.trim()
          ? data.siteName.trim()
          : DEFAULT_SITE_SETTINGS.siteName,

      tagline:
        typeof data?.tagline === "string"
          ? data.tagline
          : DEFAULT_SITE_SETTINGS.tagline,

      description:
        typeof data?.description === "string"
          ? data.description
          : DEFAULT_SITE_SETTINGS.description,

      contactEmail:
        typeof data?.contactEmail === "string"
          ? data.contactEmail
          : DEFAULT_SITE_SETTINGS.contactEmail,

      seoTitle:
        typeof data?.seoTitle === "string" && data.seoTitle.trim()
          ? data.seoTitle.trim()
          : DEFAULT_SITE_SETTINGS.seoTitle,

      seoDescription:
        typeof data?.seoDescription === "string"
          ? data.seoDescription
          : DEFAULT_SITE_SETTINGS.seoDescription,

      facebook:
        typeof data?.facebook === "string"
          ? data.facebook
          : DEFAULT_SITE_SETTINGS.facebook,

      instagram:
        typeof data?.instagram === "string"
          ? data.instagram
          : DEFAULT_SITE_SETTINGS.instagram,

      x:
        typeof data?.x === "string"
          ? data.x
          : DEFAULT_SITE_SETTINGS.x,

      youtube:
        typeof data?.youtube === "string"
          ? data.youtube
          : DEFAULT_SITE_SETTINGS.youtube,

      linkedin:
        typeof data?.linkedin === "string"
          ? data.linkedin
          : DEFAULT_SITE_SETTINGS.linkedin,

      pinterest:
        typeof data?.pinterest === "string"
          ? data.pinterest
          : DEFAULT_SITE_SETTINGS.pinterest,

      podcastSpotify:
        typeof data?.podcastSpotify === "string"
          ? data.podcastSpotify
          : DEFAULT_SITE_SETTINGS.podcastSpotify,

      podcastApple:
        typeof data?.podcastApple === "string"
          ? data.podcastApple
          : DEFAULT_SITE_SETTINGS.podcastApple,

      webinarFacebook:
        typeof data?.webinarFacebook === "string"
          ? data.webinarFacebook
          : DEFAULT_SITE_SETTINGS.webinarFacebook,

      webinarYouTube:
        typeof data?.webinarYouTube === "string"
          ? data.webinarYouTube
          : DEFAULT_SITE_SETTINGS.webinarYouTube,
    };

    return NextResponse.json(
      { success: true, settings },
      {
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate",
        },
      }
    );
  } catch (error) {
    console.error("Public settings API error:", error);

    return NextResponse.json(
      { success: false, error: "Unable to load website settings." },
      { status: 500 }
    );
  }
}