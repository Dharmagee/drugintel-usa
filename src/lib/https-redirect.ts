export const HSTS_HEADER_VALUE = "max-age=31536000; includeSubDomains";

export function shouldRedirectHttpToHttps(host: string, proto: string): boolean {
  if (host.startsWith("localhost") || host.startsWith("127.0.0.1")) {
    return false;
  }
  return proto === "http";
}

export function shouldSkipSessionRefresh(pathname: string): boolean {
  return (
    pathname.startsWith("/_next/static") ||
    pathname.startsWith("/_next/image") ||
    pathname === "/favicon.ico" ||
    /\.(?:svg|png|jpg|jpeg|gif|webp)$/i.test(pathname)
  );
}
