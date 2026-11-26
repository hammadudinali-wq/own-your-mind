import { NextRequest, NextResponse } from "next/server";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export function jsonError(message: string, status: number, headers?: Record<string, string>) {
  return NextResponse.json({ error: message }, { status, headers });
}

/* Cross-site request rokta hai: Origin (ya Sec-Fetch-Site) apni hi site ka hona chahiye */
export function isSameOrigin(request: NextRequest): boolean {
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  const origin = request.headers.get("origin");

  if (origin) {
    try {
      return !!host && new URL(origin).host === host;
    } catch {
      return false;
    }
  }

  const fetchSite = request.headers.get("sec-fetch-site");
  if (fetchSite) return fetchSite === "same-origin" || fetchSite === "none";

  return false;
}

type GuardOptions = {
  scope: string;
  limit: number;
  windowMs: number;
  maxBytes?: number;
};

/* Badalne wale (POST, PUT, PATCH, DELETE) requests ke liye. null ka matlab: sab theek */
export function guardMutation(request: NextRequest, options: GuardOptions): NextResponse | null {
  if (!isSameOrigin(request)) {
    return jsonError("Invalid request origin.", 403);
  }

  if (options.maxBytes) {
    const length = Number(request.headers.get("content-length") ?? "0");
    if (Number.isFinite(length) && length > options.maxBytes) {
      return jsonError("Request is too large.", 413);
    }
  }

  const result = rateLimit(`${options.scope}:${clientIp(request)}`, options.limit, options.windowMs);

  if (!result.allowed) {
    return jsonError("Too many requests. Please try again later.", 429, {
      "Retry-After": String(result.retryAfterSeconds),
    });
  }

  return null;
}