const origin = "https://weblaud.com";
const key = process.env.INDEXNOW_KEY || "ce74ed0842a89201ce7c7b8c24bf49bb";
const urls = [...new Set(process.argv.slice(2).map((input) => new URL(input, origin).href))];

if (!urls.length || urls.some((url) => !/^https:\/\/weblaud\.com\/insights\/[a-z0-9-]+$/.test(url))) {
  throw new Error("Pass the canonical URLs or /insights paths of the published articles.");
}
if (!/^[A-Za-z0-9-]{8,128}$/.test(key)) throw new Error("Invalid IndexNow key.");

const keyLocation = `${origin}/${key}.txt`;
async function get(url) {
  return fetch(url, { redirect: "error", signal: AbortSignal.timeout(20000) });
}
const keyResponse = await get(keyLocation);
if (!keyResponse.ok || (await keyResponse.text()).trim() !== key) {
  throw new Error("The IndexNow verification file is not available at the canonical host.");
}
const [robots, sitemap] = await Promise.all([get(`${origin}/robots.txt`), get(`${origin}/sitemap.xml`)]);
if (!robots.ok || !sitemap.ok) throw new Error("The live robots file or sitemap is unavailable.");
const sitemapXml = await sitemap.text();
for (const url of urls) {
  const page = await get(url);
  const html = await page.text();
  if (!page.ok ||
      /\bnoindex\b/i.test(page.headers.get("x-robots-tag") ?? "") ||
      /<meta[^>]+(?:robots|googlebot|bingbot)[^>]+noindex/i.test(html) ||
      !html.includes(`rel="canonical" href="${url}"`) ||
      !sitemapXml.includes(`<loc>${url}</loc>`)) {
    throw new Error(`Verify the live, indexable article and its sitemap entry before submitting: ${url}`);
  }
}

const response = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify({ host: "weblaud.com", key, keyLocation, urlList: urls }),
  signal: AbortSignal.timeout(20000),
});
if (response.status !== 200 && response.status !== 202) {
  throw new Error(`IndexNow returned HTTP ${response.status}.`);
}
console.log(`IndexNow received ${urls.length} URLs (HTTP ${response.status}).`);
