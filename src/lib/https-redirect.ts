export function shouldRedirectHttpToHttps(host: string, proto: string): boolean {
  if (host.startsWith("localhost") || host.startsWith("127.0.0.1")) {
    return false;
  }
  return proto === "http";
}
