import { NextRequest, NextResponse } from "next/server";
import { autocompleteDrugs } from "@/lib/search";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get("q") ?? "";
  const result = await autocompleteDrugs(query);
  return NextResponse.json(result);
}
