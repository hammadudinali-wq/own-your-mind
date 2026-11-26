
import { cookies } from "next/headers";
import { adminAuth } from "@/lib/firebase-admin";

const COOKIE_NAME = "__session";

export async function verifyAdminSession() {
  try {
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get(COOKIE_NAME)?.value;

    if (!sessionCookie) {
      return null;
    }

    const decodedClaims = await adminAuth.verifySessionCookie(
      sessionCookie,
      true
    );

    if (decodedClaims.admin !== true) {
      return null;
    }

    return decodedClaims;
  } catch {
    return null;
  }
}

export async function requireAdminSession() {
  const admin = await verifyAdminSession();

  if (!admin) {
    return null;
  }

  return admin;
}
