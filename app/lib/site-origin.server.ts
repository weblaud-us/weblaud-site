export function publicSiteOrigin(requestUrl: string) {
  const url = new URL(requestUrl);
  // The production proxy can forward a plain HTTP request after terminating TLS.
  return url.hostname === "weblaud.com" || url.hostname === "www.weblaud.com"
    ? "https://weblaud.com"
    : url.origin;
}
