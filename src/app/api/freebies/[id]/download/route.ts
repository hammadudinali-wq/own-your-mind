import { NextResponse } from "next/server";
import { getPublishedFreebies } from "@/lib/public-freebies";


type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const freebies = await getPublishedFreebies();
    const freebie = freebies.find((item) => item.id === id);

    if (!freebie) {
      return NextResponse.json({ error: "Freebie not found." }, { status: 404 });
    }

    const fileUrl = new URL(freebie.fileUrl);

    if (fileUrl.protocol !== "https:" || fileUrl.hostname !== "res.cloudinary.com") {
      return NextResponse.json({ error: "Invalid file source." }, { status: 400 });
    }

    const upstream = await fetch(fileUrl, { cache: "no-store", redirect: "error" });

    if (!upstream.ok || !upstream.body) {
      console.error("Cloudinary download failed:", upstream.status);
      return NextResponse.json({ error: "PDF download unavailable." }, { status: 502 });
    }

    const fileName = (freebie.fileName.toLowerCase().endsWith(".pdf")
      ? freebie.fileName
      : `${freebie.fileName}.pdf`).replace(/[\r\n]/g, "_");

    const fallbackName = fileName.replace(/[^\x20-\x7E]/g, "_").replace(/["\\]/g, "_");
    const encodedName = encodeURIComponent(fileName);

    const headers = new Headers({
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${fallbackName}"; filename*=UTF-8''${encodedName}`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    });

    const contentLength = upstream.headers.get("content-length");
    if (contentLength && /^\d+$/.test(contentLength)) {
      headers.set("Content-Length", contentLength);
    }

    return new Response(upstream.body, { status: 200, headers });
  } catch (error) {
    console.error("Freebie download failed:", error);
    return NextResponse.json({ error: "Could not download PDF." }, { status: 500 });
  }
}

