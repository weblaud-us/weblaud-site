/**
 * The one booking link — SINGLE SOURCE OF TRUTH. It is the Zcal invite the
 * site's booking modal embeds (see booking-modal.tsx), and the backend's
 * BOOKING_URL env var (used in lead auto-reply emails) must be set to the
 * same link, or leads get emailed a different event than the site books.
 */
export const BOOKING_URL = "https://zcal.co/i/JW03svfU";

export const WHITE_LABEL_PATH = "/white-label-development";

/**
 * Discovery call length — SINGLE SOURCE OF TRUTH. The site used to say both
 * "15-minute" and "30-minute"; every mention of the call's length must derive
 * from this. The Zcal event behind BOOKING_URL must be this long too.
 */
export const DISCOVERY_CALL = {
  minutes: 15,
  /** Prose, e.g. "a free 15-minute call" */
  label: "15-minute",
  /** Badges and micro-copy, e.g. "15-min session" */
  short: "15-min",
} as const;

/**
 * Reply-time promises — SINGLE SOURCE OF TRUTH, so the contact page, CTAs,
 * and emails can't drift apart.
 */
export const RESPONSE_TIME = {
  /** First human reply to an inquiry, e.g. "We typically reply within 24 hours." */
  reply: "within 24 hours",
  /** Compact form for micro-copy, e.g. "Response within 24 h" */
  replyShort: "24 h",
  /** Written proposal after a discovery call */
  proposal: "within 48 hours",
} as const;

/** Typical delivery windows. Each proposal sets its own dates and dependencies. */
export const TIMELINE = {
  min: 4,
  max: 14,
  /** Prose range, e.g. "4 to 14 weeks" */
  range: "4 to 14 weeks",
  /** Compact/inline range, e.g. "4–14 weeks" */
  rangeShort: "4–14 weeks",
  /** Simple / MVP builds */
  mvp: "4 to 6 weeks",
  /** Full enterprise builds */
  enterprise: "within 14 weeks",
} as const;

/** The published starting fee for the focused scope in the pricing guide. */
export const PRICING = {
  minLabel: "$4,500",
} as const;

export const COMPANY_LOCATION_COPY =
  "WEBLAUD LLC is registered in Wyoming, USA. Our engineering team is based in Bangladesh and works with clients worldwide.";

export const COMPANY_FOOTER_TAGLINE = "AI and custom software to cut manual work.";

/**
 * Who Weblaud is in one sentence, worded the same everywhere answer engines
 * read it (llms.txt, the Organization JSON-LD), so assistants resolve one
 * consistent entity. Change it here only.
 */
export const COMPANY_ENTITY_STATEMENT =
  "Weblaud LLC is a software company that builds AI voice receptionists, AI workflow automation and custom web and mobile software, with the scope and fixed fee agreed before work starts.";

/**
 * Company identity, contact, and location facts — SINGLE SOURCE OF TRUTH.
 * Previously duplicated across root.tsx (Organization JSON-LD), llms.txt, and
 * llms-full.txt, which risked NAP drift (inconsistent name/address/phone weakens
 * both local SEO and AI-assistant trust). All three now read from here.
 */
export const COMPANY = {
  name: "Weblaud LLC",
  legalName: "Weblaud LLC",
  url: "https://weblaud.com",
  email: "info@weblaud.com",
  phone: "+1-307-220-9766",
  github: "https://github.com/weblaud-us",
  logo: "https://weblaud.com/favicon.png",
  ogImage: "https://weblaud.com/og-image.jpg",
  twitterHandle: "@weblaud",
  /** Positioning: capability-led, serving clients worldwide. */
  remoteFirst: true,
  areaServed: ["US", "CA", "GB", "EU", "Worldwide"],
  sameAs: [
    "https://github.com/weblaud-us",
    "https://www.facebook.com/weblaud",
    "https://www.instagram.com/weblaud",
    "https://www.linkedin.com/company/weblaud",
  ],
} as const;
