// Run after npm run build. Add --browser for optional Playwright checks.
// Only the built router and a synthetic contact endpoint are used.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { once } from "node:events";

process.env.NODE_ENV = "production";
process.env.API_BASE_URL = "https://partnership.test/api/v1";
process.env.SENTRY_DSN = "";
process.env.TURNSTILE_SITE_KEY = "";
const submissions = [];
globalThis.fetch = async (url, options) => {
  const path = new URL(url).pathname;
  assert.equal(new URL(url).origin, "https://partnership.test");
  if (path === "/api/v1/contact/submit") submissions.push(JSON.parse(options.body));
  return Response.json({ success: true, data: path === "/api/v1/contact-info" ? null : [] });
};
const { createRequestHandler: createRouter } = await import("react-router");
const build = await import("../build/server/index.js");
const handle = createRouter(build, "production");
const url = "https://weblaud.test";
const contact = "/contact?service=digital-partner#project-details";
for (const [path, expected] of [
  ["/", "Explore Digital Partnership"],
  ["/services", "Explore Digital Partnership"],
  ["/solutions/digital-partner", contact],
  ["/solutions/digital-partner.md", "Dental practice demo"],
  ["/sitemap.xml", "/solutions/digital-partner"],
  [contact, 'name="monthlyBudget"'],
]) {
  const response = await handle(new Request(url + path));
  assert.equal(response.status, 200, path);
  const html = await response.text();
  assert.ok(html.includes(expected), path + " should include " + expected);
  if (path === contact) assert.doesNotMatch(html, /name="(budget|timeline)"/);
}
const result = await handle(new Request(url + "/contact.data?service=digital-partner", {
  method: "POST",
  headers: { Origin: url },
  body: new URLSearchParams({
    firstName: "Example", lastName: "Tester", email: "tester@example.test",
    message: "Review incoming requests.", currentTools: "Booking calendar",
    recurringNeeds: "Weekly check", monthlyBudget: "GBP 2000", renderedAt: String(Date.now() - 5000),
  }),
}));
assert.equal(result.status, 200);
assert.match(await result.text(), /"ok"/);
assert.equal(submissions.length, 1);
assert.equal(submissions[0].service, "digital-partner");
assert.equal(submissions[0].monthlyBudget, "GBP 2000");
assert.match(submissions[0].message, /Booking calendar[\s\S]*Weekly check/);
assert.equal(submissions[0].budget, undefined);
assert.equal(submissions[0].timeline, undefined);
console.log("Built pages, sitemap, Markdown, and partnership submission passed.");
if (!process.argv.includes("--browser")) process.exit(0);

submissions.length = 0;
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE || "playwright");
const preview = process.env.PARTNER_PREVIEW_DIR;
if (preview) await mkdir(preview, { recursive: true });
const { default: express } = await import("express");
const { createRequestHandler } = await import("@react-router/express");
const app = express();
app.use(express.static("build/client"));
app.use(createRequestHandler({ build, mode: "production" }));
const server = app.listen(0, "127.0.0.1");
await once(server, "listening");
const base = "http://127.0.0.1:" + server.address().port;
const errors = [];
let browser;
try {
  browser = await chromium.launch({ headless: true });
  for (const [width, theme] of [[1440, "dark"], [768, "light"], [375, "dark"], [320, "light"]]) {
    const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: "reduce" });
    page.setDefaultTimeout(10000);
    await page.route("**/*", route => {
      if (new URL(route.request().url()).origin === base) return route.continue();
      return route.fulfill({ status: 200, body: "" });
    });
    page.on("pageerror", error => errors.push(error.message));
    await page.addInitScript(value => localStorage.setItem("wl-theme", value), theme);
    const checkWidth = async () => {
      await page.evaluate(() => document.fonts.ready.then(() => true));
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), page.url() + " overflow at " + width);
    };
    const capture = async name => {
      if (preview) await page.screenshot({ path: join(preview, name + "-" + width + ".png"), animations: "disabled" });
    };
    const referrer = width > 768 || width === 375 ? "/" : "/services";
    await page.goto(base + referrer);
    const link = page.getByRole("link", { name: "Explore Digital Partnership" });
    await link.click();
    await page.waitForURL(base + "/solutions/digital-partner");
    await page.getByRole("heading", { name: "Your external digital department", level: 1 }).waitFor();
    await checkWidth();
    await page.evaluate(() => scrollTo(0, 0));
    await capture("partnership");
    const demo = page.getByRole("button", { name: "Test the fallback" });
    await demo.focus();
    await page.keyboard.press("Enter");
    await page.getByText("Callback assigned", { exact: true }).waitFor();
    await page.getByRole("button", { name: "Reset demo" }).click();
    await page.getByText("Callback pending", { exact: true }).waitFor();
    await page.getByRole("link", { name: "Book a 15-minute call", exact: true }).first().click();
    await page.getByRole("dialog", { name: "Choose a time to talk" }).waitFor();
    await page.keyboard.press("Escape");
    await page.getByRole("link", { name: "Tell us what you need", exact: true }).first().click();
    await page.waitForURL(base + "/contact?service=digital-partner#project-details");
    const field = name => page.locator('main [name="' + name + '"]');
    await field("currentTools").waitFor();
    assert.equal(await field("budget").count(), 0);
    assert.equal(await field("timeline").count(), 0);
    await checkWidth();
    await page.locator("#project-details").evaluate(el => el.scrollIntoView());
    await capture("inquiry");
    if (width === 375) {
      for (const [key, value] of Object.entries({
        firstName: "Example", lastName: "Tester", email: "tester@example.test",
        message: "We want to review unanswered inquiries every week.",
        currentTools: "Example scheduling tool", recurringNeeds: "Booking checks",
        monthlyBudget: "GBP 2000",
      })) await field(key).fill(value);
      // Let the form's real minimum completion time elapse.
      await page.waitForTimeout(3100);
      await page.getByRole("button", { name: "Send partnership inquiry" }).click();
      await page.getByRole("button", { name: "Send another message" }).waitFor();
      assert.equal(submissions.length, 1);
      const [lead] = submissions;
      assert.equal(lead.service, "digital-partner");
      assert.equal(lead.monthlyBudget, "GBP 2000");
      assert.match(lead.message, /Example scheduling tool/);
      assert.match(lead.message, /Booking checks/);
      assert.equal(lead.budget, undefined);
      assert.equal(lead.timeline, undefined);
    }
    console.log(width, theme, referrer, "passed");
    await page.close();
  }
  assert.deepEqual(errors, []);
  console.log("Partnership navigation, demo, booking modal and inquiry passed.");
} finally {
  await browser?.close();
  server.close();
}
