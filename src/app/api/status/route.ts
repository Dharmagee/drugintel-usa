import { NextResponse } from "next/server";
import { getServiceStatus } from "@/lib/env";
import { getFdaSnapshot, snapshotMeta } from "@/lib/snapshot";

export const dynamic = "force-dynamic";

export async function GET() {
  const bundled = getServiceStatus();
  const live = snapshotMeta(await getFdaSnapshot());
  return NextResponse.json({
    ...bundled,
    snapshot: live,
  });
}
