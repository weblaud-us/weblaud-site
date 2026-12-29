import {
  isRouteErrorResponse,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
  useLocation,
  useRouteLoaderData,
  type ShouldRevalidateFunctionArgs,
} from "react-router";
import { useState, useEffect, useRef, lazy, Suspense } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import Lenis from "lenis";

// Self-hosted fonts (were Google Fonts: two extra origins and a
// render-blocking stylesheet on every page). Each weight's CSS lists
// per-script files behind unicode-range, so browsers fetch only the subsets a
// page actually uses — normally just latin.
import "@fontsource-variable/inter/index.css";
import "@fontsource/barlow/400.css";
import "@fontsource/barlow/500.css";
import "@fontsource/barlow/600.css";
import "@fontsource/barlow/700.css";
import "@fontsource-variable/archivo/wght.css";
import barlowBoldLatin from "@fontsource/barlow/files/barlow-latin-700-normal.woff2?url";

import type { Route } from "./+types/root";
import { COMPANY } from "./lib/constants";
import { buildSiteJsonLd } from "./lib/site-schema";
import { agentViewMiddleware } from "./lib/agent-view/middleware.server";
import { DEFAULT_THEME, themeBootstrapScript } from "./lib/theme";
import Footer from "./components/ui/footer";
import "./app.css";
import NavBar from "./components/ui/navBar";
import { Toaster } from "./components/ui/sonner";
import ErrorPage from "./components/ui/error-page";
import { fetchOptional } from "./lib/api.server";
import { captureFirstTouch } from "./lib/attribution";
import { analyticsAllowed, gaBootstrapScript, needsConsentFor, readConsent } from "./lib/consent";
import { ConsentBanner } from "./components/ui/consent-banner";
import type { ContactInfo } from "./lib/types";

// Disabled for now (see App) but kept: lazy so its ~700 lines of animation
// code aren't in every page's root bundle while it isn't shown.
const IntroLoader = lazy(() => import("./components/ui/introLoader"));

const GA_MEASUREMENT_ID = "G-16QLSZ8K04";

/**
 * Serves Markdown and zero-JS HTML views of content pages to AI agents
 * (.md URLs, Accept: text/markdown, AI crawler user agents and the
 * agents.weblaud.com mirror), and logs crawler visits. See lib/agent-view.
 */
export const middleware: Route.MiddlewareFunction[] = [agentViewMiddleware];

export async function loader({ request }: Route.LoaderArgs) {
  // A slow footer lookup must not hold the page open past a route's own deadline.
  const contactInfo = await fetchOptional<ContactInfo | null>("/contact-info", null, {
    signal: AbortSignal.timeout(2000),
  });
  // Public by design (it is embedded in every Turnstile widget). Read at
  // runtime so a key change needs a restart, not a rebuild. See turnstile.tsx.
  const turnstileSiteKey = process.env.TURNSTILE_SITE_KEY ?? "";
  // Error monitoring (see entry.client.tsx / lib/sentry.server.ts). A DSN is
  // public by design — it only allows sending events. Unset = no SDK at all.
  const sentryDsn = process.env.SENTRY_DSN?.trim() ?? "";
  const sentryEnvironment = process.env.SENTRY_ENVIRONMENT || process.env.NODE_ENV || "production";
  // EEA/UK/CH visitors get Consent Mode defaults and the banner (lib/consent.ts).
  // Locally there's no Cloudflare, so DEV_COUNTRY=DE (dev server only, never
  // in production) stands in for the header to show the banner.
  const country =
    request.headers.get("CF-IPCountry") ??
    (process.env.NODE_ENV === "production" ? null : (process.env.DEV_COUNTRY ?? null));
  const needsConsent = needsConsentFor(country);
  const consent = needsConsent ? readConsent(request.headers.get("Cookie")) : null;
  return { contactInfo, turnstileSiteKey, sentryDsn, sentryEnvironment, needsConsent, consent };
}

/**
 * Nothing above changes between page views: env values, the visitor's
 * country and consent cookie, and contact details edited in the admin. So
 * the root loader re-runs after a form post (and on a fresh load), not on
 * every navigation.
 */
export function shouldRevalidate({
  formMethod,
  defaultShouldRevalidate,
}: ShouldRevalidateFunctionArgs) {
  if (formMethod && formMethod !== "GET") return defaultShouldRevalidate;
  return false;
}

export const links: Route.LinksFunction = () => [
  { rel: "icon", href: "/favicon.png", type: "image/png" },
  { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
  // Only the face every page's <h1> renders in. Preloading more fonts would
  // compete with the CSS and hero image for a phone's first round trips.
  {
    rel: "preload",
    href: barlowBoldLatin,
    as: "font",
    type: "font/woff2",
    crossOrigin: "anonymous",
  },
];

export const meta: Route.MetaFunction = () => {
  return [
    { title: "Weblaud LLC – Software Development Company" },
    {
      name: "description",
      content:
        "Weblaud builds AI workflows, receptionists, operations software, and web and mobile apps. Agree on a fixed fee and work directly with senior engineers.",
    },
    { property: "og:site_name", content: COMPANY.name },
    { property: "og:locale", content: "en_US" },
    { property: "og:image", content: COMPANY.ogImage },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:site", content: COMPANY.twitterHandle },
    { name: "twitter:image", content: COMPANY.ogImage },
    { name: "theme-color", content: "#000000" },
  ];
};

export function Layout({ children }: { children: React.ReactNode }) {
  // Undefined while an error boundary renders after the root loader failed.
  const rootData = useRouteLoaderData<typeof loader>("root");

  const needsConsent = rootData?.needsConsent ?? false;
  const consent = rootData?.consent ?? null;

  // Where this visitor first came from, for lead attribution. A no-op once
  // stored, and, where consent is required, only after the visitor accepts
  // (the banner records it then).
  useEffect(() => {
    if (analyticsAllowed(needsConsent, consent)) captureFirstTouch();
  }, [needsConsent, consent]);

  // Organization + WebSite. Product, answer and landing pages reference the
  // Organization's @id, so crawlers link everything to this one entity.
  const jsonLd = buildSiteJsonLd();

  return (
    // suppressHydrationWarning: themeBootstrapScript sets data-theme before
    // React hydrates, so a visitor on the light theme differs from the server.
    <html lang="en" data-theme={DEFAULT_THEME} suppressHydrationWarning>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <Meta />
        <Links />
        {/* After <Meta />, which renders the theme-color tag this script updates. */}
        <script dangerouslySetInnerHTML={{ __html: themeBootstrapScript }} />
        {rootData?.sentryDsn && (
          <>
            <meta name="sentry-dsn" content={rootData.sentryDsn} />
            <meta name="sentry-environment" content={rootData.sentryEnvironment} />
          </>
        )}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {/* Google Analytics (GA4).
            The page view is queued in dataLayer immediately, but gtag.js
            (~195 KB, with long tasks) is only fetched once the page has
            loaded and the main thread is idle, so it never competes with
            first paint on a phone. gtag.js replays the queue when it runs. */}
        <script
          dangerouslySetInnerHTML={{
            __html: gaBootstrapScript(GA_MEASUREMENT_ID, { needsConsent, consent }),
          }}
        />
      </head>
      <body className="[overflow-x:clip] antialiased">
        {children}
        {needsConsent && <ConsentBanner initialChoice={consent} />}
        <Toaster />
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App({ loaderData }: Route.ComponentProps) {
  // TEMPORARILY DISABLED (Change back to 'true', 'false' to re-enable loader in 5 months)
  const [showLoader, setShowLoader] = useState(false);
  const [isLoaderComplete, setIsLoaderComplete] = useState(true);
  const location = useLocation();

  useEffect(() => {
    if (typeof window !== "undefined") {
      const hasSeenIntro = sessionStorage.getItem("hasSeenIntro");
      if (hasSeenIntro) {
        setShowLoader(false);
        setIsLoaderComplete(true);
      } else {
        sessionStorage.setItem("hasSeenIntro", "true");
      }
    }
  }, []);

  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    // Smooth scrolling only applies to mouse/trackpad wheels — Lenis leaves
    // touch scrolling native — yet its animation-frame loop below would run
    // every frame on phones for nothing. Skip it there, and for anyone who
    // asked their OS for reduced motion.
    const wantsSmoothScroll =
      window.matchMedia("(pointer: fine)").matches &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!wantsSmoothScroll) return;

    const lenis = new Lenis({
      duration: 0.5,
      easing: (t) => 1 - Math.pow(1 - t, 3),
      smoothWheel: true,
      wheelMultiplier: 1.1,
      touchMultiplier: 1.2,
    });
    lenisRef.current = lenis;
    (window as any).lenis = lenis;

    let animationFrameId: number;
    function raf(time: number) {
      lenis.raf(time);
      animationFrameId = requestAnimationFrame(raf);
    }
    animationFrameId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(animationFrameId);
      lenis.destroy();
      lenisRef.current = null;
      (window as any).lenis = null;
    };
  }, []);

  // New page: start at the top, unless the link names a section (/#discuss),
  // which the hash effect below scrolls to instead.
  useEffect(() => {
    if (typeof window === "undefined" || location.hash) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: true });
    } else {
      window.scrollTo(0, 0);
    }
  }, [location.pathname]);

  // Section links such as "/#discuss", from this page or another. Keyed on
  // location.key so a second click on the same link scrolls again.
  useEffect(() => {
    if (typeof window === "undefined" || !location.hash) return;
    const target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (!target) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (lenisRef.current) {
      // Lenis ignores scroll-margin, so pass the section's own offset.
      const offset = -parseFloat(getComputedStyle(target).scrollMarginTop || "0");
      lenisRef.current.scrollTo(target, { offset, immediate: reduce });
    } else {
      target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    }
  }, [location.key]);

  const handleLoaderComplete = () => {
    setShowLoader(false);
    setIsLoaderComplete(true);
  };

  return (
    // reducedMotion="user": framer-motion skips transform/layout animations
    // for visitors whose OS asks for reduced motion.
    <MotionConfig reducedMotion="user">
      <AnimatePresence mode="wait">
        {showLoader && (
          <Suspense fallback={null}>
            <IntroLoader onComplete={handleLoaderComplete} />
          </Suspense>
        )}
      </AnimatePresence>

      <AnimatePresence initial={false}>
        {isLoaderComplete && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          >
            <NavBar />
            {/* initial={false}: the server-rendered page must be visible at
                first paint. Without it the SSR HTML shipped <main> at
                opacity 0 + blur, and nothing appeared until the JS had
                downloaded and hydrated (~4–5 s on a mid-range phone).
                Client-side route changes still fade. No filter: blur() —
                blurring the whole page is expensive on mobile GPUs. */}
            <AnimatePresence mode="wait" initial={false}>
              <motion.main
                key={location.pathname}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              >
                <Outlet />
              </motion.main>
            </AnimatePresence>
            <Footer contactInfo={loaderData.contactInfo} />
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  // A root-level boundary replaces the whole app tree, so the chrome has to be
  // rendered here by hand. The root loader may itself have failed, hence the
  // optional read of its data.
  const rootData = useRouteLoaderData<typeof loader>("root");

  let code: string | undefined;
  let badge = "Something went wrong";
  let title = "Something went wrong on our end.";
  // Only claim someone was told when error monitoring is actually on.
  const notified = !!rootData?.sentryDsn;
  let description: string = notified
    ? "An unexpected error occurred while loading this page. Our team has been notified. Try again in a moment."
    : "An unexpected error occurred while loading this page. Try again in a moment — if it keeps happening, get in touch and we'll sort it out.";
  let stack: string | undefined;

  if (isRouteErrorResponse(error)) {
    code = String(error.status);

    if (error.status === 404) {
      badge = "Page not found";
      title = "This page took a wrong turn.";
      description =
        "The page you're looking for doesn't exist, or it may have been moved or renamed. Let's get you back on track.";
    } else if (error.status === 401 || error.status === 403) {
      badge = "Access denied";
      title = "You don't have access to this page.";
      description =
        "This area is restricted. If you believe you should have access, please sign in with an authorised account.";
    } else if (error.status >= 500) {
      badge = "Server error";
      title = "Our server hit a snag.";
      description = notified
        ? `Something failed while we were putting this page together. Our team has been notified — please try again shortly, or email ${COMPANY.email} if it's urgent.`
        : `Something failed while we were putting this page together. Please try again shortly — if it keeps happening, email ${COMPANY.email}.`;
    } else {
      title = error.statusText || title;
    }
  } else if (import.meta.env.DEV && error instanceof Error) {
    description = error.message;
    stack = error.stack;
  }

  const errorPage = (
    <ErrorPage
      code={code}
      badge={badge}
      title={title}
      description={description}
      primaryAction={{ label: "Back to Home", to: "/" }}
      detail={stack}
    />
  );

  return (
    <>
      <NavBar />
      {errorPage}
      <Footer contactInfo={rootData?.contactInfo ?? null} />
    </>
  );
}
