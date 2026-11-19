import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { generateCreditScoreCoaching } from "@/lib/gemini";

const requestSchema = z.object({
  creditScore: z.coerce.number().min(300).max(850),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = requestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { message: "Invalid credit score provided.", data: null },
        { status: 400 }
      );
    }

    const data = await generateCreditScoreCoaching(parsed.data.creditScore);
    return NextResponse.json({ message: "success", data }, { status: 200 });
  } catch (error: any) {
    console.error("Error in /api/credit-advice:", error);
    const message =
      error instanceof Error
        ? error.message
        : "Unable to generate credit advice right now.";
    return NextResponse.json({ message, data: null }, { status: 500 });
  }
}
