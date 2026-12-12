#!/usr/bin/env node
/**
 * Submit weblaud.com URLs to IndexNow, which shares them with Bing (behind
 * ChatGPT search and Copilot), Yandex, Seznam, Naver and others.
 *
 *   npm run indexnow -- /answers /answers/fixed-fee-saas-mvp
 *   npm run indexnow -- --changed-since 2026-12-12
 *   npm run indexnow -- --all
 *   npm run indexnow -- --all --dry-run --origin http://localhost:3000
 *
 * Every URL is checked first: it must return 200, carry no noindex, have a
 * canonical tag pointing at itself and be listed in the sitemap. The key file
 * must be live at the canonical host. --dry-run runs the checks and prints
 * the list without submitting. --origin fetches pages, the sitemap and the
 * key file from another server (e.g. a local production build) while
 * checking against the canonical weblaud.com URLs.
 */
const CANONICAL = "https://weblaud.com";
const ENDPOINT = "https://api.indexnow.org/indexnow";
const key = process.env.INDEXNOW_KEY || "ce74ed0842a89201ce7c7b8c24bf49bb";

function parseArgs(argv) {
  const options = { paths: [], all: false, dryRun: false, changedSince: null, origin: CANONICAL };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--all") options.all = true;
    else if (arg === "--dry-run") options.dryRun = true;
    else if (arg === "--changed-since") options.changedSince = argv[++i];
    else if (arg.startsWith("--changed-since=")) options.changedSince = arg.split("=")[1];
    else if (arg === "--origin") options.origin = argv[++i];
    else if (arg.startsWith("--origin=")) options.origin = arg.split("=")[1];
    else if (arg.startsWith("--")) throw new Error(`Unknown option ${arg}`);
    else options.paths.push(arg);
  }
  options.origin = options.origin.replace(/\/+$/, "");
  if (options.changedSince && !/^\d{4}-\d{2}-\d{2}$/.test(options.changedSince)) {
    throw new Error("--changed-since takes a date: YYYY-MM-DD");
  }
  if (!options.all && !options.changedSince && !options.paths.length) {
    throw new Error("Pass paths or canonical URLs, --changed-since YYYY-MM-DD, or --all.");
  }
  return options;
}

const options = parseArgs(process.argv.slice(2));
if (!/^[A-Za-z0-9-]{8,128}$/.test(key)) throw new Error("Invalid IndexNow key.");

async function get(url) {
  return fetch(url, { redirect: "error", signal: AbortSignal.timeout(20000) });
}

/**
 * The canonical form of a page URL: weblaud.com host (sitemap locs carry the
 * serving origin), "/" for the home page, no trailing slash elsewhere.
 */
function toCanonical(input) {
  const url = new URL(input, CANONICAL);
  const path = url.pathname === "/" ? "/" : url.pathname.replace(/\/+$/, "");
  return `${CANONICAL}${path}${url.search}`;
}

const keyResponse = await get(`${options.origin}/${key}.txt`);
if (!keyResponse.ok || (await keyResponse.text()).trim() !== key) {
  throw new Error(`The IndexNow key file is not available at ${options.origin}/${key}.txt.`);
}

const [robots, sitemap] = await Promise.all([get(`${options.origin}/robots.txt`), get(`${options.origin}/sitemap.xml`)]);
if (!robots.ok || !sitemap.ok) throw new Error("The robots file or sitemap is unavailable.");
const sitemapXml = await sitemap.text();
const entries = [...sitemapXml.matchAll(/<url>\s*<loc>([^<]+)<\/loc>\s*<lastmod>([^<]+)<\/lastmod>/g)].map(([, loc, lastmod]) => ({
  url: toCanonical(loc.replace(/&amp;/g, "&")),
  lastmod,
}));
const listed = new Set(entries.map((entry) => entry.url));

const selected = new Set();
for (const input of options.paths) {
  if (/^https?:\/\//.test(input) && new URL(input).host !== new URL(CANONICAL).host) {
    throw new Error(`${input} is not a ${CANONICAL} URL.`);
  }
  selected.add(toCanonical(input));
}
if (options.all) for (const entry of entries) selected.add(entry.url);
if (options.changedSince) {
  for (const entry of entries) if (entry.lastmod >= options.changedSince) selected.add(entry.url);
}

// Markdown views share their page's canonical URL; never submit them.
const urls = [...selected].filter((url) => !url.endsWith(".md"));
if (!urls.length) throw new Error("No URLs matched.");

const problems = [];
for (const url of urls) {
  const page = await get(`${options.origin}${new URL(url).pathname}`);
  const html = await page.text();
  if (!page.ok) problems.push(`${url}: HTTP ${page.status}`);
  else if (/\bnoindex\b/i.test(page.headers.get("x-robots-tag") ?? "")) problems.push(`${url}: X-Robots-Tag noindex`);
  else if (/<meta[^>]+(?:robots|googlebot|bingbot)[^>]+noindex/i.test(html)) problems.push(`${url}: meta noindex`);
  else if (!html.includes(`rel="canonical" href="${url}"`)) problems.push(`${url}: canonical tag does not match`);
  else if (!listed.has(url)) problems.push(`${url}: not in the sitemap`);
}
if (problems.length) {
  throw new Error(`Fix these before submitting:\n- ${problems.join("\n- ")}`);
}

if (options.dryRun) {
  console.log(`Dry run: ${urls.length} URL(s) passed the checks and would be submitted:\n${urls.join("\n")}`);
  process.exit(0);
}

const response = await fetch(ENDPOINT, {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify({ host: new URL(CANONICAL).host, key, keyLocation: `${CANONICAL}/${key}.txt`, urlList: urls }),
  signal: AbortSignal.timeout(20000),
});
if (response.status !== 200 && response.status !== 202) {
  throw new Error(`IndexNow returned HTTP ${response.status}.`);
}
console.log(`IndexNow received ${urls.length} URL(s) (HTTP ${response.status}).`);
