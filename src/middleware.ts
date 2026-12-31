import { NextResponse, type NextRequest } from "next/server";
import {
  HSTS_HEADER_VALUE,
  shouldRedirectHttpToHttps,
  shouldSkipSessionRefresh,
} from "@/lib/https-redirect";
import { updateSession } from "@/lib/supabase/middleware";

function requestProto(request: NextRequest): string {
  return (
    request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim() ??
    request.nextUrl.protocol.replace(":", "")
  );
}

function withHsts(response: NextResponse, proto: string): NextResponse {
  if (proto === "https") {
    response.headers.set("Strict-Transport-Security", HSTS_HEADER_VALUE);
  }
  return response;
}

function redirectHttpToHttps(request: NextRequest): NextResponse | null {
  const host = request.headers.get("host") ?? "";
  const proto = requestProto(request);
  if (!shouldRedirectHttpToHttps(host, proto)) {
    return null;
  }
  const url = request.nextUrl.clone();
  url.protocol = "https:";
  return NextResponse.redirect(url, 308);
}

export async function middleware(request: NextRequest) {
  const httpsRedirect = redirectHttpToHttps(request);
  if (httpsRedirect) {
    return httpsRedirect;
  }
  const proto = requestProto(request);
  if (shouldSkipSessionRefresh(request.nextUrl.pathname)) {
    return withHsts(NextResponse.next(), proto);
  }
  return withHsts(await updateSession(request), proto);
}

// Match every path so HTTP `/_next/static/*` upgrades too (listing CSS).
export const config = {
  matcher: ["/((?!_next/image).*)"],
};
