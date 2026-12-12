/**
 * agents.weblaud.com: a read-only mirror of weblaud.com for AI agents.
 *
 * Every page that has an agent view is served from the origin's own
 * Markdown (most clients) or zero-JS HTML (browsers), so the text is exactly
 * what the human page says. The origin builds those views; this Worker only
 * picks one and forwards the request. Pages without an agent view redirect
 * to weblaud.com, and every response names its weblaud.com canonical.
 *
 * Standard web APIs only (no Workers-specific types), so the site's
 * TypeScript config checks it and vitest runs its tests. See README.md.
 */

import { bypassAgentView } from "../../../app/lib/agent-view/negotiate";

export interface Env {
  /** Origin to mirror. Defaults to production. */
  ORIGIN?: string;
}

/** Files served as they are: they're already plain text for machines. */
const PASS_THROUGH = new Set(["/robots.txt", "/sitemap.xml", "/llms.txt", "/llms-full.txt"]);

const MIRROR_USER_AGENT = "weblaud-agents-mirror/1.0 (+https://agents.weblaud.com)";

type MediaRange = { type: string; q: number };

function parseAccept(accept: string): MediaRange[] {
  return accept
    .split(",")
    .map((part) => {
      const [type, ...params] = part.trim().split(";");
      const qParam = params.map((p) => p.trim()).find((p) => p.toLowerCase().startsWith("q="));
      const q = qParam ? Number.parseFloat(qParam.slice(2)) : 1;
      return { type: type.trim().toLowerCase(), q: Number.isFinite(q) ? q : 0 };
    })
    .filter((range) => range.type);
}

const maxQ = (ranges: MediaRange[]) => (ranges.length ? Math.max(...ranges.map((r) => r.q)) : undefined);

/**
 * Browsers (which list text/html) get zero-JS HTML; agents and tools get
 * Markdown. Same rule as mirrorView() in the site's lib/agent-view/negotiate.ts.
 */
export function mirrorView(accept: string | null): "markdown" | "lite" {
  if (!accept) return "markdown";
  const ranges = parseAccept(accept);
  const isHtml = (r: MediaRange) => r.type === "text/html" || r.type === "application/xhtml+xml";
  const markdownQ = maxQ(ranges.filter((r) => r.type === "text/markdown" || r.type === "text/x-markdown")) ?? 0;
  const htmlQ =
    maxQ(ranges.filter(isHtml)) ?? maxQ(ranges.filter((r) => r.type === "text/*")) ?? maxQ(ranges.filter((r) => r.type === "*/*")) ?? 0;
  if (markdownQ > 0 && markdownQ >= htmlQ) return "markdown";
  return ranges.some((r) => isHtml(r) && r.q > 0) ? "lite" : "markdown";
}

function mirrorHeaders(source: HeadersInit, negotiated = true) {
  const headers = new Headers(source);
  headers.delete("set-cookie");
  headers.set("Access-Control-Allow-Origin", "*");
  if (negotiated) {
    headers.set("Cache-Control", "private, no-store");
    const vary = (headers.get("Vary") ?? "").toLowerCase().split(",").map((name) => name.trim());
    for (const name of ["Accept", "User-Agent"]) {
      if (!vary.includes(name.toLowerCase()) && !vary.includes("*")) headers.append("Vary", name);
    }
  }
  return headers;
}

function textResponse(status: number, body: string, extra: Record<string, string> = {}) {
  return new Response(body, {
    status,
    headers: mirrorHeaders({ "Content-Type": "text/plain; charset=utf-8", ...extra }),
  });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    if (request.method !== "GET" && request.method !== "HEAD") {
      return textResponse(405, "Method Not Allowed\n", { Allow: "GET, HEAD" });
    }

    const origin = (env.ORIGIN || "https://weblaud.com").replace(/\/+$/, "");
    const url = new URL(request.url);
    const path = url.pathname;
    const passThrough = PASS_THROUGH.has(path) || bypassAgentView(path);

    const headers = new Headers({ "User-Agent": MIRROR_USER_AGENT });
    const accept = request.headers.get("Accept");
    if (accept) headers.set("Accept", accept);
    const visitor = request.headers.get("User-Agent");
    if (visitor) headers.set("X-Mirror-User-Agent", visitor);
    if (!passThrough) headers.set("X-Agent-View", mirrorView(accept));

    const upstream = await fetch(`${origin}${path}${url.search}`, {
      method: request.method,
      headers,
      redirect: "manual",
    });

    if (passThrough) {
      return new Response(upstream.body, { status: upstream.status, statusText: upstream.statusText, headers: mirrorHeaders(upstream.headers, false) });
    }

    // Origin redirects (renamed pages, trailing slashes) stay on the mirror.
    if (upstream.status >= 300 && upstream.status < 400) {
      const responseHeaders = mirrorHeaders(upstream.headers);
      const location = upstream.headers.get("Location");
      if (location) {
        const target = new URL(location, `${origin}/`);
        if (target.origin === new URL(origin).origin) {
          responseHeaders.set("Location", `${url.origin}${target.pathname}${target.search}`);
        }
      }
      return new Response(null, { status: upstream.status, headers: responseHeaders });
    }

    if (upstream.status >= 400) {
      const reason = upstream.status === 404 ? "Not Found" : `Origin error ${upstream.status}`;
      return textResponse(upstream.status, `${reason}: ${origin}${path}\n`);
    }

    // The origin answered with the normal page: this page has no agent view.
    if (!upstream.headers.get("X-Agent-View")) {
      return new Response(null, {
        status: 302,
        headers: mirrorHeaders({ Location: `${origin}${path}${url.search}` }),
      });
    }

    return new Response(upstream.body, { status: upstream.status, statusText: upstream.statusText, headers: mirrorHeaders(upstream.headers) });
  },
};
