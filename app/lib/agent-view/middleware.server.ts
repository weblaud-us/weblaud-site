import type { MiddlewareFunction } from "react-router";
import { COMPANY } from "~/lib/constants";
import { ApiError } from "~/lib/api.server";
import { articleMarkdown, loadInsight } from "~/lib/insights.server";
import { IS_REVIEW_BUILD, REVIEW_ROBOTS_HEADER } from "~/lib/review-build";
import { agentDocForPath, hasAgentDoc, normalizeAgentPath } from "./docs.server";
import { markdownUrl, renderLiteHtml, renderMarkdown } from "./doc";
import {
  AGENT_VIEW_HEADER,
  MIRROR_USER_AGENT_HEADER,
  bypassAgentView,
  chooseAgentView,
  crawlerName,
  type AgentView,
} from "./negotiate";

/**
 * Root middleware (exported from app/root.tsx).
 *
 * - Agent view: a page with an agent doc, requested as /path.md, with
 *   Accept: text/markdown, by an AI agent user agent, through the
 *   agents.weblaud.com mirror or with X-Agent-View. The response is built
 *   without rendering React and points back to the canonical page.
 * - Otherwise the normal page, plus a Link header advertising the Markdown
 *   view when one exists.
 * - One JSON log line per crawler request (PM2 logs), to see which AI
 *   crawlers actually visit.
 *
 * Search engines always get the normal page (see negotiate.ts).
 */

const CACHE_CONTROL = "private, no-store";
const VARY = "Accept, User-Agent, X-Agent-View";
const insightPath = /^\/insights\/([a-z0-9]+(?:-[a-z0-9]+)*)$/;

/** Set AGENT_VIEW_UA=off to stop serving Markdown by user agent (explicit requests still work). */
const userAgentNegotiation = () => process.env.AGENT_VIEW_UA !== "off";

function logCrawler(userAgent: string | null, path: string, view: AgentView | "html", status: number) {
  const crawler = crawlerName(userAgent);
  if (!crawler) return;
  console.info(
    JSON.stringify({ event: "crawler_request", bot: crawler.name, ai: crawler.ai, path, view, status }),
  );
}

/** Appends to a header without duplicating a value already present. */
function appendHeader(headers: Headers, name: string, value: string) {
  const current = headers.get(name);
  if (!current) {
    headers.set(name, value);
    return;
  }
  const values = current.split(",").map((part) => part.trim().toLowerCase());
  const missing = value.split(",").map((part) => part.trim()).filter((part) => !values.includes(part.toLowerCase()));
  if (missing.length) headers.set(name, `${current}, ${missing.join(", ")}`);
}

export const agentViewMiddleware: MiddlewareFunction<Response> = async ({ request }, next) => {
  if (request.method !== "GET" && request.method !== "HEAD") return next();
  const url = new URL(request.url);
  if (bypassAgentView(url.pathname)) return next();

  // The agents.weblaud.com Worker fetches with its own user agent and passes
  // the visitor's along, so the crawler log still names the bot.
  const userAgent = request.headers.get("User-Agent");
  const visitor = request.headers.get(MIRROR_USER_AGENT_HEADER) ?? userAgent;
  const choice = chooseAgentView({
    pathname: url.pathname,
    host: request.headers.get("Host") ?? url.host,
    accept: request.headers.get("Accept"),
    userAgent,
    agentViewHeader: request.headers.get(AGENT_VIEW_HEADER),
    userAgentNegotiation: userAgentNegotiation(),
  });

  if (choice.view) {
    const match = insightPath.exec(choice.path);
    if (match && choice.view === "markdown") {
      const headers = new Headers({
        "Cache-Control": CACHE_CONTROL, Vary: VARY, "Content-Type": "text/markdown; charset=utf-8",
        "X-Content-Type-Options": "nosniff", [AGENT_VIEW_HEADER]: "markdown",
      });
      try {
        const article = await loadInsight(match[1]);
        headers.set("Link", `<${COMPANY.url}${choice.path}>; rel="canonical"`);
        if (IS_REVIEW_BUILD) headers.set("X-Robots-Tag", REVIEW_ROBOTS_HEADER);
        logCrawler(visitor, url.pathname, "markdown", 200);
        return new Response(request.method === "HEAD" ? null : articleMarkdown(article), { headers });
      } catch (error) {
        const status = error instanceof ApiError && error.status === 404 ? 404 : 503;
        logCrawler(visitor, url.pathname, "markdown", status);
        return new Response(request.method === "HEAD" ? null : status === 404 ? "Not found" : "Unavailable", { status, headers });
      }
    }
    const doc = await agentDocForPath(choice.path);
    if (doc) {
      const markdown = choice.view === "markdown";
      const headers = new Headers({
        "Content-Type": markdown ? "text/markdown; charset=utf-8" : "text/html; charset=utf-8",
        "Cache-Control": CACHE_CONTROL,
        Vary: VARY,
        Link: `<${doc.canonical}>; rel="canonical"`,
        [AGENT_VIEW_HEADER]: choice.view,
        "X-Content-Type-Options": "nosniff",
      });
      if (IS_REVIEW_BUILD) headers.set("X-Robots-Tag", REVIEW_ROBOTS_HEADER);
      logCrawler(visitor, url.pathname, choice.view, 200);
      const body = request.method === "HEAD" ? null : markdown ? renderMarkdown(doc) : renderLiteHtml(doc);
      return new Response(body, { status: 200, headers });
    }
    if (choice.reason === "suffix") {
      logCrawler(visitor, url.pathname, "markdown", 404);
      return new Response(request.method === "HEAD" ? null : "Not Found\n", {
        status: 404,
        headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=300" },
      });
    }
    // No agent view for this page (home, services, ...): serve the normal page.
  }

  const response = await next();
  logCrawler(visitor, url.pathname, "html", response.status);

  const isHtml = response.headers.get("Content-Type")?.includes("text/html");
  if (!response.ok || !isHtml || (!hasAgentDoc(url.pathname) && !insightPath.test(url.pathname))) return response;

  const canonical = `${COMPANY.url}${normalizeAgentPath(url.pathname)}`;
  const headers = new Headers(response.headers);
  headers.set("Cache-Control", CACHE_CONTROL);
  appendHeader(headers, "Vary", VARY);
  appendHeader(headers, "Link", `<${markdownUrl(canonical)}>; rel="alternate"; type="text/markdown"`);
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
};
