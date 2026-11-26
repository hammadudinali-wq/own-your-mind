import { connection, NextResponse } from "next/server";
import { getPublishedFreebies } from "@/lib/public-freebies";

export async function GET() {
  await connection();

  try {
    const freebies = await getPublishedFreebies();
    return NextResponse.json({ success: true, freebies });
  } catch (error) {
    console.error("GET public freebies failed:", error);
    return NextResponse.json(
      { success: false, error: "Could not load freebies." },
      { status: 500 }
    );
  }
}
