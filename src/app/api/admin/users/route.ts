import { NextRequest, NextResponse } from "next/server";
import { adminAuth } from "@/lib/firebase-admin";
import { requireAdminSession, type AdminRole } from "@/lib/admin-session";

const VALID_ROLES: AdminRole[] = [
  "administrator",
  "editor",
  "author",
];

function getRole(user: {
  customClaims?: Record<string, unknown>;
}): AdminRole | null {
  const claims = user.customClaims ?? {};

  if (
    claims.role === "administrator" ||
    claims.role === "editor" ||
    claims.role === "author"
  ) {
    return claims.role;
  }

  return claims.admin === true ? "administrator" : null;
}

async function getAllUsers() {
  const users = [];
  let pageToken: string | undefined;

  do {
    const result = await adminAuth.listUsers(1000, pageToken);
    users.push(...result.users);
    pageToken = result.pageToken;
  } while (pageToken);

  return users;
}

export async function GET() {
  const admin = await requireAdminSession();

  if (!admin) {
    return NextResponse.json(
      { error: "Administrator access required." },
      { status: 403 }
    );
  }

  try {
    const users = await getAllUsers();

    return NextResponse.json({
      users: users.map((user) => ({
        uid: user.uid,
        isCurrentUser: user.uid === admin.uid,
        email: user.email ?? null,
        displayName: user.displayName ?? null,
        disabled: user.disabled,
        role: getRole(user),
        createdAt: user.metadata.creationTime,
        lastSignInAt: user.metadata.lastSignInTime ?? null,
      })),
    }, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error("User listing failed:", error);
    return NextResponse.json(
      { error: "Could not load users." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const admin = await requireAdminSession();

  if (!admin) {
    return NextResponse.json(
      { error: "Administrator access required." },
      { status: 403 }
    );
  }

  let createdUid: string | null = null;

  try {
    const body = await request.json();
    const email =
      typeof body.email === "string"
        ? body.email.trim().toLowerCase()
        : "";
    const role = body.role as AdminRole;

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Enter a valid email address." },
        { status: 400 }
      );
    }

    if (!VALID_ROLES.includes(role)) {
      return NextResponse.json(
        { error: "Invalid role." },
        { status: 400 }
      );
    }

    let target;
    let created = false;

    try {
      target = await adminAuth.getUserByEmail(email);
    } catch (error) {
      const code = (error as { code?: string })?.code;

      if (code !== "auth/user-not-found") {
        throw error;
      }

      try {
        target = await adminAuth.createUser({
          email,
          emailVerified: false,
          disabled: false,
        });
        created = true;
        createdUid = target.uid;
      } catch (createError) {
        const createCode =
          (createError as { code?: string })?.code;

        // Handle another request creating the same email simultaneously.
        if (createCode === "auth/email-already-exists") {
          target = await adminAuth.getUserByEmail(email);
        } else {
          throw createError;
        }
      }
    }

    if (target.uid === admin.uid && role !== "administrator") {
      if (created) await adminAuth.deleteUser(target.uid);

      return NextResponse.json({
        error: "You cannot change your own Administrator role.",
      }, { status: 400 });
    }

    const allUsers = await getAllUsers();
    const currentAdminCount = allUsers.filter(
      (user) => getRole(user) === "administrator"
    ).length;

    if (
      getRole(target) === "administrator" &&
      role !== "administrator" &&
      currentAdminCount <= 1
    ) {
      if (created) await adminAuth.deleteUser(target.uid);

      return NextResponse.json({
        error: "The last Administrator cannot be demoted.",
      }, { status: 400 });
    }

    let passwordSetupLink: string | null = null;

    try {
      if (created) {
        passwordSetupLink =
          await adminAuth.generatePasswordResetLink(email);
      }

      const existingClaims = target.customClaims ?? {};

      await adminAuth.setCustomUserClaims(target.uid, {
        ...existingClaims,
        role,
        admin: role === "administrator",
      });

      if (!created) {
        await adminAuth.revokeRefreshTokens(target.uid);
      }
    } catch (error) {
      // Avoid leaving a partially created account behind.
      if (created) {
        await adminAuth.deleteUser(target.uid).catch(() => undefined);
      }
      throw error;
    }

    createdUid = null;

    return NextResponse.json({
      success: true,
      created,
      passwordSetupLink,
      message: created
        ? `Account created and ${role} role assigned. Share the password setup link with the user.`
        : `Role updated to ${role}. The user must sign in again.`,
    });
  } catch (error) {
    if (createdUid) {
      await adminAuth.deleteUser(createdUid).catch(() => undefined);
    }

    console.error("User creation / role update failed:", error);

    const code = (error as { code?: string })?.code;

    if (code === "auth/email-already-exists") {
      return NextResponse.json(
        { error: "An account with this email already exists. Please refresh and try again." },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { error: "Could not create the account or update its role. Check Firebase Admin configuration." },
      { status: 500 }
    );
  }
}
export async function DELETE(request: NextRequest) {
  const admin = await requireAdminSession();

  if (!admin) {
    return NextResponse.json(
      { error: "Administrator access required." },
      { status: 403 }
    );
  }

  try {
    const body = await request.json().catch(() => null);
    const uid =
      typeof body?.uid === "string" ? body.uid.trim() : "";

    if (!uid || uid.length > 128) {
      return NextResponse.json(
        { error: "A valid user ID is required." },
        { status: 400 }
      );
    }

    if (uid === admin.uid) {
      return NextResponse.json(
        { error: "You cannot delete your own account." },
        { status: 400 }
      );
    }

    const target = await adminAuth.getUser(uid);

    if (getRole(target) === "administrator") {
      const allUsers = await getAllUsers();
      const administratorCount = allUsers.filter(
        (user) => getRole(user) === "administrator"
      ).length;

      if (administratorCount <= 1) {
        return NextResponse.json(
          { error: "The last Administrator cannot be deleted." },
          { status: 400 }
        );
      }
    }

    await adminAuth.deleteUser(uid);

    return NextResponse.json({
      success: true,
      message: "User account and assigned role deleted successfully.",
    });
  } catch (error) {
    const code = (error as { code?: string })?.code;

    if (code === "auth/user-not-found") {
      return NextResponse.json(
        { error: "User account was not found." },
        { status: 404 }
      );
    }

    console.error("User deletion failed:", error);

    return NextResponse.json(
      { error: "Could not delete the user account." },
      { status: 500 }
    );
  }
}
