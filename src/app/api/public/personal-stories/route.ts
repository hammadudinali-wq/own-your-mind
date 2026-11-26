import { NextRequest, NextResponse } from "next/server";
import { createHash } from "crypto";
import { FieldValue } from "firebase-admin/firestore";
import { adminDb } from "@/lib/firebase-admin";


function cleanText(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function makeExcerpt(content: string): string {
  const plainText = content.replace(/\s+/g, " ").trim();
  return plainText.length > 180
    ? `${plainText.slice(0, 177)}...`
    : plainText;
}

export async function POST(request: NextRequest) {
  try {
    const body: unknown = await request.json();

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json(
        { success: false, message: "Invalid submission." },
        { status: 400 }
      );
    }

    const data = body as Record<string, unknown>;

    // Honeypot spam protection
    if (cleanText(data.website)) {
      return NextResponse.json({
        success: true,
        message: "Your story has been submitted for review.",
      }, { status: 201 });
    }

    const authorName = cleanText(data.authorName);
    const email = cleanText(data.email).toLowerCase();
    const title = cleanText(data.title);
    const content = cleanText(data.content);
    const isAnonymous = data.isAnonymous === true;
    const consentToPublish = data.consentToPublish === true;

    if (
      authorName.length < 2 ||
      authorName.length > 80 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      email.length > 254 ||
      title.length < 8 ||
      title.length > 120 ||
      content.length < 100 ||
      content.length > 12000
    ) {
      return NextResponse.json({
        success: false,
        message: "Please check your details. Title must be 8–120 characters and story 100–12,000 characters.",
      }, { status: 400 });
    }

    if (!consentToPublish) {
      return NextResponse.json({
        success: false,
        message: "Please confirm your permission for story review and publication.",
      }, { status: 400 });
    }

    const normalizedTitle = title.toLowerCase().replace(/\s+/g, " ");
    const emailHash = createHash("sha256")
      .update(email)
      .digest("hex");

    const previousSubmissions = await adminDb
      .collection("personalStories")
      .where("emailHash", "==", emailHash)
      .limit(50)
      .get();

    const duplicate = previousSubmissions.docs.some(
      (doc) => doc.data().normalizedTitle === normalizedTitle
    );

    if (duplicate) {
      return NextResponse.json({
        success: false,
        message: "A story with this title has already been submitted using this email.",
      }, { status: 409 });
    }

    const storyRef = await adminDb
      .collection("personalStories")
      .add({
        title,
        slug: "",
        excerpt: makeExcerpt(content),
        content,
        authorName,
        authorDisplayName: isAnonymous ? "Anonymous" : authorName,
        authorEmail: email,
        emailHash,
        normalizedTitle,
        isAnonymous,
        consentToPublish: true,
        status: "pending",
        createdAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
        publishedAt: null,
      });

    return NextResponse.json({
      success: true,
      message: "Your story has been submitted successfully. It will be reviewed before publication.",
      submissionId: storyRef.id,
    }, { status: 201 });

  } catch (error) {
    console.error("Personal story submission error:", error);

    return NextResponse.json({
      success: false,
      message: "We could not submit your story right now. Please try again later.",
    }, { status: 500 });
  }
}

