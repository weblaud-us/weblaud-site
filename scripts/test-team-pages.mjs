// Exercise the actual production router, including the root loader, headers,
// JSON-LD and React Router's .data serialization. No backend or credentials needed.
import assert from "node:assert/strict";
import { setTimeout as delay } from "node:timers/promises";

process.env.NODE_ENV = "production";
process.env.SENTRY_DSN = "";
process.env.API_BASE_URL = "https://team-api.test/api/v1";

const marker = "PRIVATE-DRAFT-MUST-NEVER-RENDER";
const member = {
  _id: "1", name: "Example Writer", title: "Engineer", isActive: true,
  createdAt: "2026-12-23", order: 1, social: {}, slug: "example-writer",
  headline: "A test </script><script>unsafe()</script> & a lesson",
  storyDraft: { headline: marker },
};
const story = {
  ...member,
  chapters: ["First step", "Decision", "Lesson"].map(heading => ({ heading, text: "Sample.", notes: marker })),
  onYourProject: ["Ask", "Show", "Review"],
};

let published = true;
let stalled = false;
const timedOut = new Set();
globalThis.fetch = async (url, { signal } = {}) => {
  const path = String(url).slice(process.env.API_BASE_URL.length);
  if (stalled && (path === "/team" || path === "/contact-info")) {
    // A transport that accepts the request and never sends response headers.
    try {
      await delay(6000, null, { signal });
    } catch (error) {
      if (signal?.aborted) timedOut.add(path);
      throw error;
    }
  }
  if (path === "/team/slug/example-writer" && !published) {
    return Response.json({ success: false }, { status: 404 });
  }
  const data = {
    "/team": [published ? member : { ...member, slug: undefined, headline: undefined }],
    "/team/slug/example-writer": story,
    "/insights": [],
    "/contact-info": null,
  }[path];
  return Response.json({ success: true, data });
};

const { createRequestHandler } = await import("react-router");
const handle = createRequestHandler(await import("../build/server/index.js"), "production");

async function read(path, expectedStatus) {
  const response = await handle(new Request("https://weblaud.com" + path));
  assert.equal(response.status, expectedStatus, path);
  assert.match(response.headers.get("cache-control") ?? "", /no-store/, path);
  if (expectedStatus === 503) assert.equal(response.headers.get("retry-after"), "60");
  const body = await response.text();
  assert(!body.includes(marker), `Private field exposed on ${path}`);
  // The router's data stream carries the original string. Only HTML must
  // escape the tag, including inside JSON-LD and the hydration script.
  const type = response.headers.get("content-type") ?? "";
  if (path.endsWith(".data")) {
    assert.match(type, /^text\/x-script\b/, path);
  } else {
    assert.match(type, /^text\/html\b/, path);
    assert(!body.includes("<script>unsafe()</script>"), `Unescaped headline on ${path}`);
  }
  if (expectedStatus !== 200) assert(!/ProfilePage|CollectionPage/.test(body), path);
  return body;
}

for (const suffix of ["", ".data"]) {
  const directory = await read("/team" + suffix, 200);
  const profile = await read("/team/example-writer" + suffix, 200);
  assert(directory.includes(member.slug));
  assert(profile.includes("First step"));
  if (!suffix) {
    assert(directory.includes("CollectionPage"));
    assert(profile.includes("ProfilePage"));
    const schemas = [...profile.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
    const page = schemas.map(([, json]) => JSON.parse(json)).find(item => item["@type"] === "ProfilePage");
    assert.equal(page?.mainEntity?.description, member.headline);
  }
}

published = false;
for (const suffix of ["", ".data"]) {
  const directory = await read("/team" + suffix, 200);
  assert(directory.includes(member.name) && !directory.includes(member.slug));
  await read("/team/example-writer" + suffix, 404);
}

stalled = true;
await read("/team", 503);
assert.deepEqual(timedOut, new Set(["/team", "/contact-info"]));
console.log("Team pages passed production rendering, privacy, withdrawal and timeout checks.");
