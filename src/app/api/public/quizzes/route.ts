import { NextResponse } from "next/server";
import { getPublishedQuizzes } from "@/lib/public-quizzes";

export async function GET() {
  try {
    const quizzes = await getPublishedQuizzes();

    return NextResponse.json(
      { success: true, quizzes },
      {
        headers: {
          "Cache-Control": "no-store, max-age=0",
        },
      }
    );
  } catch (error) {
    console.error("Public quizzes API error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to load published quizzes.",
      },
      {
        status: 500,
        headers: {
          "Cache-Control": "no-store, max-age=0",
        },
      }
    );
  }
}
