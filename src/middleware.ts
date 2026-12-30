import { NextResponse, type NextRequest } from "next/server";
import { shouldRedirectHttpToHttps } from "@/lib/https-redirect";
import { updateSession } from "@/lib/supabase/middleware";

function redirectHttpToHttps(request: NextRequest): NextResponse | null {
  const host = request.headers.get("host") ?? "";
  const proto =
    request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim() ??
    request.nextUrl.protocol.replace(":", "");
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
  return updateSession(request);
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
