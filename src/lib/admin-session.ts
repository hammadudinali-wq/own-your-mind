import { cookies } from "next/headers";
import { adminAuth } from "@/lib/firebase-admin";

export type AdminRole = "administrator" | "editor" | "author";

export type AdminSession = {
  uid: string;
  email?: string;
  role: AdminRole;
  [key: string]: unknown;
};

const COOKIE_NAME = "__session";

function resolveRole(claims: Record<string, unknown>): AdminRole | null {
  const role = claims.role;

  if (
    role === "administrator" ||
    role === "editor" ||
    role === "author"
  ) {
    return role;
  }

  // Backward compatibility for the existing administrator account.
  if (claims.admin === true) {
    return "administrator";
  }

  return null;
}

export async function verifyAdminSession(): Promise<AdminSession | null> {
  try {
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get(COOKIE_NAME)?.value;

    if (!sessionCookie) return null;

    const decoded = await adminAuth.verifySessionCookie(sessionCookie, true);
    const claims = decoded as Record<string, unknown>;
    const role = resolveRole(claims);

    if (!role || typeof claims.uid !== "string") return null;

    return {
      ...claims,
      uid: claims.uid,
      role,
    } as AdminSession;
  } catch {
    return null;
  }
}

export async function requireAdminSession(): Promise<AdminSession | null> {
  const session = await verifyAdminSession();

  return session?.role === "administrator" ? session : null;
}

export async function requireRoleSession(
  allowedRoles: AdminRole[]
): Promise<AdminSession | null> {
  const session = await verifyAdminSession();

  if (!session || !allowedRoles.includes(session.role)) return null;

  return session;
}
