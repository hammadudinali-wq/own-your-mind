import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { FieldValue } from "firebase-admin/firestore";
import type { DocumentData } from "firebase-admin/firestore";
import { adminDb } from "@/lib/firebase-admin";
import { requireAdminSession } from "@/lib/admin-session";

const KEYS = [
  "siteName",
  "tagline",
  "description",
  "contactEmail",
  "seoTitle",
  "seoDescription",
  "facebook",
  "instagram",
  "x",
  "youtube",
  "linkedin",
  "podcastSpotify",
  "podcastApple",
  "webinarFacebook",
  "webinarYouTube",
] as const;

type Key = (typeof KEYS)[number];
type SiteSettings = Record<Key, string>;
type ParseResult = { ok: true; value: SiteSettings } | { ok: false; error: string };

const LIMITS: Record<Key, number> = {
  siteName: 60,
  tagline: 120,
  description: 300,
  contactEmail: 120,
  seoTitle: 70,
  seoDescription: 160,
  facebook: 300,
  instagram: 300,
  x: 300,
  youtube: 300,
  linkedin: 300,
  podcastSpotify: 300,
  podcastApple: 300,
  webinarFacebook: 300,
  webinarYouTube: 300,
};

const LABELS: Record<Key, string> = {
  siteName: "Site name",
  tagline: "Tagline",
  description: "Description",
  contactEmail: "Contact email",
  seoTitle: "SEO title",
  seoDescription: "SEO description",
  facebook: "Facebook",
  instagram: "Instagram",
  x: "X",
  youtube: "YouTube",
  linkedin: "LinkedIn",
  podcastSpotify: "Spotify Podcast",
  podcastApple: "Apple Podcasts",
  webinarFacebook: "Facebook Webinar",
  webinarYouTube: "YouTube Webinar",
};

const URL_KEYS: Key[] = [
  "facebook",
  "instagram",
  "x",
  "youtube",
  "linkedin",
  "podcastSpotify",
  "podcastApple",
  "webinarFacebook",
  "webinarYouTube",
];

const DEFAULTS: SiteSettings = {
  siteName: "OWN YOUR MIND",
  tagline: "Calm reads for restless minds",
  description: "Blogs, stories, quizzes and resources for mental and emotional wellbeing.",
  contactEmail: "",
  seoTitle: "OWN YOUR MIND | Calm Reads for Restless Minds",
  seoDescription:
    "Blogs, stories, quizzes and resources for mental and emotional wellbeing. Calm reads for restless minds.",
  facebook: "",
  instagram: "",
  x: "",
  youtube: "",
  linkedin: "",
  podcastSpotify: "",
  podcastApple: "",
  webinarFacebook: "",
  webinarYouTube: "",
};

/* ---------- HELPERS ---------- */
function settingsRef() {
  return adminDb.collection("settings").doc("site");
}

function clean(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function unauthorized() {
  return NextResponse.json({ error: "Unauthorized access." }, { status: 401 });
}

function fail(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

function isJson(request: NextRequest) {
  return request.headers.get("content-type")?.includes("application/json") ?? false;
}

async function readJson(request: NextRequest): Promise<Record<string, unknown> | null> {
  if (!isJson(request)) return null;
  try {
    const data: unknown = await request.json();
    if (data && typeof data === "object" && !Array.isArray(data)) {
      return data as Record<string, unknown>;
    }
    return null;
  } catch {
    return null;
  }
}

function normalize(data: DocumentData | undefined): SiteSettings {
  const out: SiteSettings = { ...DEFAULTS };
  if (!data) return out;

  for (const key of KEYS) {
    const value = data[key];
    if (typeof value === "string") out[key] = value.slice(0, LIMITS[key]);
  }
  return out;
}

function parse(body: Record<string, unknown>): ParseResult {
  const value = {} as SiteSettings;

  for (const key of KEYS) {
    value[key] = clean(body[key], LIMITS[key]);
  }

  if (value.siteName.length < 2) {
    return { ok: false, error: "Site name must be at least 2 characters." };
  }

  if (value.contactEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.contactEmail)) {
    return { ok: false, error: "Please enter a valid contact email." };
  }

  for (const key of URL_KEYS) {
    if (value[key] && !/^https?:\/\/\S+$/i.test(value[key])) {
      return { ok: false, error: `${LABELS[key]} link must start with http:// or https://.` };
    }
  }

  return { ok: true, value };
}

/* ---------- GET ---------- */
export async function GET() {
  const admin = await requireAdminSession();
  if (!admin) return unauthorized();

  try {
    const snapshot = await settingsRef().get();
    return NextResponse.json({ settings: normalize(snapshot.data()) });
  } catch (error) {
    console.error("GET settings failed:", error);
    return fail("Could not load settings.", 500);
  }
}

/* ---------- PUT ---------- */
export async function PUT(request: NextRequest) {
  const admin = await requireAdminSession();
  if (!admin) return unauthorized();

  const body = await readJson(request);
  if (!body) return fail("Invalid request.", 415);

  const parsed = parse(body);
  if (!parsed.ok) return fail(parsed.error);

  try {
    await settingsRef().set(
      {
        ...parsed.value,
        updatedAt: FieldValue.serverTimestamp(),
        updatedBy: admin.uid,
      },
      { merge: true },
    );

    revalidateTag("site-settings", "max");

    return NextResponse.json({ settings: parsed.value });
  } catch (error) {
    console.error("PUT settings failed:", error);
    return fail("Could not save settings.", 500);
  }
}