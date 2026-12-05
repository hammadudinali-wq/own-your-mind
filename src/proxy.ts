import { NextRequest, NextResponse } from "next/server";
import { adminDb } from "@/lib/firebase-admin";

function cleanPath(value: string) {
  const path = value.split("?")[0];
  return path.length > 1 ? path.replace(/\/+$/, "") : "/";
}

export async function proxy(request: NextRequest) {
  try {
    const currentPath = cleanPath(request.nextUrl.pathname);
    const currentFullPath = request.nextUrl.pathname + request.nextUrl.search;

    const snapshot = await adminDb
      .collection("urlRedirects")
      .where("active", "==", true)
      .get();

    const rows = snapshot.docs.map((doc) => doc.data());

    const match =
      rows.find((row) => row.oldPath === currentFullPath) ??
      rows.find((row) => cleanPath(String(row.oldPath ?? "")) === currentPath);

    if (!match || typeof match.newPath !== "string") {
      return NextResponse.next();
    }

    const destination = new URL(match.newPath, request.url);

    if (!destination.search && request.nextUrl.search) {
      destination.search = request.nextUrl.search;
    }

    if (destination.origin !== request.nextUrl.origin) {
      return NextResponse.next();
    }

    if (
      cleanPath(destination.pathname) === currentPath &&
      destination.search === request.nextUrl.search
    ) {
      return NextResponse.next();
    }

    const status = match.statusCode === 301 ? 301 : 302;
    return NextResponse.redirect(destination, status);
  } catch (error) {
    console.error("Public URL redirect failed:", error);
    return NextResponse.next();
  }
}

export const config = {
  matcher: ["/post/:path*", "/blogs/:path*"],
};
