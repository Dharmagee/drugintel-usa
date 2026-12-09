import { NextRequest, NextResponse } from "next/server";
import { getDrugDetail } from "@/lib/search";

export const dynamic = "force-dynamic";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const drug = await getDrugDetail(decodeURIComponent(id));
  if (!drug) {
    return NextResponse.json({ error: "Drug not found" }, { status: 404 });
  }
  return NextResponse.json(drug);
}
