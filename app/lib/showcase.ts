/**
 * Display helpers for the /clients showcase. Everything here is worked out
 * from data the admin already enters (link URLs and client names), so cards
 * read concretely before any logo or screenshot is uploaded.
 */

export type ShowcasePlatform = "web" | "android" | "ios";

export interface ShowcaseLinkInput {
  label: string;
  url: string;
}

export interface ShowcaseLinkView {
  /** Visible button text: the bare domain for a client website, otherwise the admin's label. */
  text: string;
  /** The admin's label, read to screen readers when the domain is shown instead. */
  label: string;
  url: string;
  /** Null for links that are not the client's product, such as a WebLaud case study. */
  platform: ShowcasePlatform | null;
}

const PLATFORM_ORDER: ShowcasePlatform[] = ["web", "android", "ios"];

const PLATFORM_LABELS: Record<ShowcasePlatform, string> = {
  web: "Website",
  android: "Android app",
  ios: "iOS app",
};

function hostOf(url: string): string {
  try {
    return new URL(url).hostname.toLowerCase().replace(/^www\./, "");
  } catch {
    return "";
  }
}

export function describeShowcaseLink({ label, url }: ShowcaseLinkInput): ShowcaseLinkView {
  const host = hostOf(url);

  if (host === "play.google.com") {
    return { text: label || "Google Play", label, url, platform: "android" };
  }
  if (host === "apps.apple.com" || host === "itunes.apple.com") {
    return { text: label || "App Store", label, url, platform: "ios" };
  }
  if (!host || host === "weblaud.com" || host.endsWith(".weblaud.com")) {
    return { text: label || host || url, label, url, platform: null };
  }
  return { text: host, label, url, platform: "web" };
}

/** "Website", "Android app", "iOS app" in a fixed order, each listed once. */
export function platformLabels(links: ShowcaseLinkInput[]): string[] {
  const found = new Set(links.map((link) => describeShowcaseLink(link).platform));
  return PLATFORM_ORDER.filter((platform) => found.has(platform)).map(
    (platform) => PLATFORM_LABELS[platform],
  );
}

/**
 * Monogram for a client without a logo. Keeps a short all-caps acronym as
 * written ("ACS Group" → "ACS"), otherwise takes the first letters of the
 * first two words ("Bondi Pathshala" → "BP").
 */
export function initialsOf(name: string): string {
  const words = name
    .trim()
    .split(/\s+/)
    .map((word) => word.replace(/[^\p{L}\p{N}]/gu, ""))
    .filter(Boolean);
  if (words.length === 0) return "?";

  const [first] = words;
  if (first.length >= 2 && first.length <= 4 && /\p{Lu}/u.test(first) && first === first.toUpperCase()) {
    return first;
  }
  return words
    .slice(0, 2)
    .map((word) => Array.from(word)[0])
    .join("")
    .toUpperCase();
}
