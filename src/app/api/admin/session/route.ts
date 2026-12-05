import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { FieldValue } from "firebase-admin/firestore";
import { adminAuth, adminDb } from "@/lib/firebase-admin";
import { requireAdminSession } from "@/lib/admin-session";
import { guardMutation, jsonError } from "@/lib/request-guard";

const SESSION_DURATION = 5 * 24 * 60 * 60 * 1000;
const COOKIE_NAME = "__session";
const MAX_LOGIN_AGE_SECONDS = 5 * 60;

export async function POST(request: NextRequest) {
  const blocked = guardMutation(request, {
    scope: "admin-session",
    limit: 10,
    windowMs: 10 * 60 * 1000,
    maxBytes: 16 * 1024,
  });
  if (blocked) return blocked;

  if (!request.headers.get("content-type")?.includes("application/json")) {
    return jsonError("Invalid request.", 415);
  }

  try {
    const body: unknown = await request.json();
    const record =
      body && typeof body === "object" && !Array.isArray(body)
        ? (body as Record<string, unknown>)
        : null;

    const idToken = record?.idToken;
    const rememberMe = record?.rememberMe;

    if (typeof idToken !== "string" || !idToken || idToken.length > 4096) {
      return jsonError("Firebase ID token is required.", 400);
    }

    if (rememberMe !== undefined && typeof rememberMe !== "boolean") {
      return jsonError("Remember me must be a boolean value.", 400);
    }

    const shouldRemember = rememberMe !== false;

    // true: revoked token reject hoga
    const decodedToken = await adminAuth.verifyIdToken(idToken, true);

    // Session sirf abhi ke taaza login se banta hai
    const authTime = typeof decodedToken.auth_time === "number" ? decodedToken.auth_time : 0;
    if (Math.floor(Date.now() / 1000) - authTime > MAX_LOGIN_AGE_SECONDS) {
      return jsonError("Please sign in again.", 401);
    }

    if (
      decodedToken.admin !== true &&
      !["administrator", "editor", "author"].includes(
        String(decodedToken.role ?? "")
      )
    ) {
      return jsonError("You are not authorized to access the admin panel.", 403);
    }

    const sessionCookie = await adminAuth.createSessionCookie(idToken, {
      expiresIn: SESSION_DURATION,
    });

    const response = NextResponse.json({ success: true });
    response.headers.set("Cache-Control", "no-store");

    response.cookies.set(COOKIE_NAME, sessionCookie, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
      ...(shouldRemember ? { maxAge: SESSION_DURATION / 1000 } : {}),
    });

    // Synchronize public contact email only after a matching pending email change.
    // A sync failure must never prevent a valid administrator from signing in.
    if (decodedToken.email) {
      try {
        const settingsRef = adminDb.collection("settings").doc("site");
        const signedInEmail = decodedToken.email.trim().toLowerCase();

        const emailWasSynced = await adminDb.runTransaction(async (transaction) => {
          const snapshot = await transaction.get(settingsRef);
          const data = snapshot.data();

          if (
            data?.pendingAdminEmailSyncUid === decodedToken.uid &&
            typeof data.pendingAdminEmailSyncTarget === "string" &&
            data.pendingAdminEmailSyncTarget.toLowerCase() === signedInEmail
          ) {
            transaction.set(
              settingsRef,
              {
                contactEmail: decodedToken.email,
                adminEmail: decodedToken.email,
                adminEmailUpdatedAt: FieldValue.serverTimestamp(),
                pendingAdminEmailSyncUid: FieldValue.delete(),
                pendingAdminEmailSyncTarget: FieldValue.delete(),
                pendingAdminEmailSyncAt: FieldValue.delete(),
              },
              { merge: true }
            );

            return true;
          }

          return false;
        });

        if (emailWasSynced) {
          revalidateTag("site-settings", "max");
        }
      } catch (syncError) {
        console.error("Admin email synchronization failed:", syncError);
      }
    }

    return response;
  } catch (error) {
    console.error("Admin session creation failed:", error);
    return jsonError("Authentication failed. Please sign in again.", 401);
  }
}

export async function DELETE(request: NextRequest) {
  const blocked = guardMutation(request, {
    scope: "admin-logout",
    limit: 30,
    windowMs: 10 * 60 * 1000,
  });
  if (blocked) return blocked;

  // Logout par us admin ke saare purane sessions invalid kar do
  const admin = await requireAdminSession();

  if (admin) {
    try {
      await adminAuth.revokeRefreshTokens(admin.uid);
    } catch (error) {
      console.error("Could not revoke refresh tokens:", error);
    }
  }

  const response = NextResponse.json({ success: true });
  response.headers.set("Cache-Control", "no-store");

  response.cookies.set(COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: 0,
  });

  return response;
}
