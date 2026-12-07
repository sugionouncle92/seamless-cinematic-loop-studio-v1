import { NextResponse } from "next/server";
import { getAIStatus } from "@/lib/ai-server";

export async function GET() {
  return NextResponse.json(getAIStatus());
}
