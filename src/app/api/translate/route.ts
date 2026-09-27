import { NextRequest, NextResponse } from "next/server";
import { translateText } from "@/lib/translate";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { text, from = "auto", to } = body;

    if (!text || typeof text !== "string") {
      return NextResponse.json(
        { error: "Text is required for translation" },
        { status: 400 }
      );
    }

    if (!to || (to !== "ar" && to !== "en")) {
      return NextResponse.json(
        { error: "Target language ('to') must be 'ar' or 'en'" },
        { status: 400 }
      );
    }

    const translatedText = await translateText({ text, from, to });

    return NextResponse.json({
      originalText: text,
      translatedText,
      from,
      to,
    });
  } catch (error: any) {
    console.error("API /api/translate error:", error);
    return NextResponse.json(
      { error: "Failed to translate text" },
      { status: 500 }
    );
  }
}
