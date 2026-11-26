import { createHash } from "node:crypto";
import { FieldValue } from "firebase-admin/firestore";
import { NextResponse } from "next/server";
import { adminDb } from "@/lib/firebase-admin";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const email = typeof body.email === "string"
      ? body.email.trim().toLowerCase()
      : "";

    if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { success: false, message: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    const documentId = createHash("sha256").update(email).digest("hex");
    const subscriberRef = adminDb.collection("newsletterSubscribers").doc(documentId);

    const alreadySubscribed = await adminDb.runTransaction(async (transaction) => {
      const existing = await transaction.get(subscriberRef);

      if (existing.exists) return true;

      transaction.create(subscriberRef, {
        email,
        createdAt: FieldValue.serverTimestamp(),
        source: "website-footer",
      });

      return false;
    });

    return NextResponse.json({
      success: true,
      message: alreadySubscribed
        ? "You're already subscribed. Thank you!"
        : "Thank you for subscribing! You're now on our newsletter list.",
    });
  } catch (error) {
    console.error("Newsletter subscription error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to subscribe right now. Please try again later." },
      { status: 500 }
    );
  }
}
