/**
 * Decides when a request gets an agent view (Markdown or zero-JS HTML)
 * instead of the normal page. Pure functions, no server imports, so the
 * rules are easy to test.
 *
 * Search engines never get an agent view: Googlebot, Bingbot, Applebot and
 * any user agent not on AI_AGENT_TOKENS receive the normal HTML, and every
 * agent view carries the same text as the page it mirrors (see docs.server.ts
 * and agent-view.test.tsx). Google-Extended is a robots.txt token, not a user
 * agent, so it never appears here.
 */

export type AgentView = "markdown" | "lite";

/** The mirror host the Cloudflare Worker serves (deploy/cloudflare-agents-worker). */
export const AGENT_HOST = "agents.weblaud.com";

/** Set by the Worker on origin requests, and sent back on agent-view responses. */
export const AGENT_VIEW_HEADER = "X-Agent-View";

/** The visitor's User-Agent, forwarded by the Worker (which fetches with its own). */
export const MIRROR_USER_AGENT_HEADER = "X-Mirror-User-Agent";

/** File requests and framework data never participate in page negotiation. */
export function bypassAgentView(pathname: string) {
  return /^\/(?:_next|assets)(?:\/|$)/i.test(pathname) ||
    (/\.[^/.]+$/.test(pathname) && !pathname.endsWith(".md"));
}

/**
 * AI assistants and crawlers that get Markdown when they fetch a page with a
 * Markdown view. The Grok and xAI names are community-observed tokens: xAI
 * publishes no official crawler list.
 */
export const AI_AGENT_TOKENS = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-User",
  "Claude-SearchBot",
  "PerplexityBot",
  "Perplexity-User",
  "GrokBot",
  "xAI-Grok",
  "xAI-SearchBot",
  "Grok-DeepSearch",
] as const;

/** Logged for comparison (and to spot crawler blocking), but always served HTML. */
const LOGGED_ONLY_TOKENS = [
  "Googlebot",
  "Google-InspectionTool",
  "bingbot",
  "Applebot",
  "DuckAssistBot",
  "MistralAI-User",
  "Amazonbot",
  "meta-externalagent",
  "Meta-ExternalFetcher",
  "Bytespider",
  "cohere-ai",
  "YouBot",
  "DeepSeekBot",
] as const;

function tokenPattern(token: string) {
  const escaped = token.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  // A token is a whole product name: "GPTBot/1.2" matches, "NotGPTBotX" doesn't.
  return new RegExp(`(?:^|[^A-Za-z0-9-])${escaped}(?:$|[^A-Za-z0-9-])`, "i");
}

const AI_AGENT_PATTERNS = AI_AGENT_TOKENS.map((token) => [token, tokenPattern(token)] as const);
const LOGGED_PATTERNS = LOGGED_ONLY_TOKENS.map((token) => [token, tokenPattern(token)] as const);

/** The AI agent token in a User-Agent header, or null. */
export function aiAgentName(userAgent: string | null): string | null {
  if (!userAgent) return null;
  return AI_AGENT_PATTERNS.find(([, pattern]) => pattern.test(userAgent))?.[0] ?? null;
}

/** Any crawler worth a log line: AI agents first, then search engines and other bots. */
export function crawlerName(userAgent: string | null): { name: string; ai: boolean } | null {
  if (!userAgent) return null;
  const ai = aiAgentName(userAgent);
  if (ai) return { name: ai, ai: true };
  const other = LOGGED_PATTERNS.find(([, pattern]) => pattern.test(userAgent))?.[0];
  return other ? { name: other, ai: false } : null;
}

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

const MARKDOWN_TYPES = new Set(["text/markdown", "text/x-markdown"]);
const HTML_TYPES = new Set(["text/html", "application/xhtml+xml"]);

const maxQ = (ranges: MediaRange[]) => (ranges.length ? Math.max(...ranges.map((r) => r.q)) : undefined);

/**
 * True when the client names Markdown explicitly and ranks it at least as
 * high as HTML. Wildcards never select Markdown: `*\/*` and `text/*` alone
 * get the normal page. HTML's rank comes from the most specific range that
 * covers it. A tie (e.g. "text/markdown, text/html, *\/*") goes to Markdown,
 * because only an agent lists Markdown at all.
 */
export function markdownPreferred(accept: string | null): boolean {
  if (!accept) return false;
  const ranges = parseAccept(accept);
  const markdownQ = maxQ(ranges.filter((r) => MARKDOWN_TYPES.has(r.type))) ?? 0;
  if (markdownQ <= 0) return false;
  const htmlQ =
    maxQ(ranges.filter((r) => HTML_TYPES.has(r.type))) ??
    maxQ(ranges.filter((r) => r.type === "text/*")) ??
    maxQ(ranges.filter((r) => r.type === "*/*")) ??
    0;
  return markdownQ >= htmlQ;
}

/** True when the client names HTML explicitly (browsers do; curl and most agents don't). */
export function acceptsHtml(accept: string | null): boolean {
  if (!accept) return false;
  return parseAccept(accept).some((r) => HTML_TYPES.has(r.type) && r.q > 0);
}

/** "/answers/foo.md" -> { path: "/answers/foo", suffix: true } */
export function splitMarkdownSuffix(pathname: string): { path: string; suffix: boolean } {
  if (!pathname.endsWith(".md")) return { path: pathname, suffix: false };
  const path = pathname.slice(0, -".md".length);
  return { path: path || "/", suffix: true };
}

export type AgentViewReason = "suffix" | "header" | "host" | "accept" | "user-agent";

export interface AgentViewChoice {
  /** The page path, without a .md suffix. */
  path: string;
  view: AgentView | null;
  reason: AgentViewReason | null;
}

export interface AgentViewRequest {
  pathname: string;
  host: string | null;
  accept: string | null;
  userAgent: string | null;
  /** The X-Agent-View request header. */
  agentViewHeader: string | null;
  /** False when AGENT_VIEW_UA=off: only explicit requests get agent views. */
  userAgentNegotiation?: boolean;
}

/** On the mirror host, browsers get readable zero-JS HTML and everything else Markdown. */
export function mirrorView(accept: string | null): AgentView {
  if (markdownPreferred(accept)) return "markdown";
  return acceptsHtml(accept) ? "lite" : "markdown";
}

export function chooseAgentView(request: AgentViewRequest): AgentViewChoice {
  const { path, suffix } = splitMarkdownSuffix(request.pathname);
  if (suffix) return { path, view: "markdown", reason: "suffix" };

  const header = request.agentViewHeader?.trim().toLowerCase();
  if (header === "markdown" || header === "lite") return { path, view: header, reason: "header" };

  const host = request.host?.split(":")[0].toLowerCase();
  if (host === AGENT_HOST) return { path, view: mirrorView(request.accept), reason: "host" };

  if (markdownPreferred(request.accept)) return { path, view: "markdown", reason: "accept" };

  if (request.userAgentNegotiation !== false && aiAgentName(request.userAgent)) {
    return { path, view: "markdown", reason: "user-agent" };
  }
  return { path, view: null, reason: null };
}
