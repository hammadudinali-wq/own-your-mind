
import { NextResponse } from "next/server";
import { verifyAdminSession } from "@/lib/admin-session";

export async function GET() {
  const admin = await verifyAdminSession();

  if (!admin) {
    return NextResponse.json(
      {
        authenticated: false,
        error: "Unauthorized access.",
      },
      { status: 401 }
    );
  }

  return NextResponse.json({
    authenticated: true,
    admin: {
      uid: admin.uid,
      email: admin.email ?? null,
      role: admin.role,
    },
  });
}


