import { NextResponse } from "next/server";
import { getAIStatus } from "@/lib/ai-server";

export async function GET(req: Request) {
  // Reading request headers ensures this route is dynamically evaluated per request
  void req.headers.get("cache-control");
  return NextResponse.json(getAIStatus(), {
    headers: { "Cache-Control": "no-store, max-age=0" },
  });
}
