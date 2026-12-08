import { NextRequest, NextResponse } from "next/server";
import { searchDrugs } from "@/lib/search";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get("q") ?? "";
  const result = await searchDrugs(query);
  return NextResponse.json(result);
}
