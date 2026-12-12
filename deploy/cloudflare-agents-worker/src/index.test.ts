import { afterEach, describe, expect, it, vi } from "vitest";
import worker, { mirrorView } from "./index";

const env = { ORIGIN: "https://weblaud.com" };

function stubOrigin(response: Response) {
  const fetchMock = vi.fn(async (_input: RequestInfo | URL, _init?: RequestInit) => response);
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

const sentHeaders = (fetchMock: ReturnType<typeof stubOrigin>) => new Headers(fetchMock.mock.calls[0][1]?.headers);

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("agents.weblaud.com worker", () => {
  it("only serves GET and HEAD", async () => {
    const response = await worker.fetch(new Request("https://agents.weblaud.com/answers", { method: "POST" }), env);
    expect(response.status).toBe(405);
    expect(response.headers.get("Allow")).toBe("GET, HEAD");
  });

  it.each(["/llms.txt", "/assets/readme.md", "/_next/static/app.js", "/photo.png"])("passes %s through untouched", async (path) => {
    const fetchMock = stubOrigin(
      new Response("# Weblaud LLC", { headers: { "Content-Type": "text/markdown", "Set-Cookie": "a=b" } }),
    );
    const response = await worker.fetch(new Request(`https://agents.weblaud.com${path}`), env);
    expect(fetchMock.mock.calls[0][0]).toBe(`https://weblaud.com${path}`);
    expect(sentHeaders(fetchMock).get("X-Agent-View")).toBeNull();
    expect(await response.text()).toBe("# Weblaud LLC");
    expect(response.headers.get("Set-Cookie")).toBeNull();
    expect(response.headers.get("Access-Control-Allow-Origin")).toBe("*");
  });

  it("asks the origin for Markdown, or zero-JS HTML for browsers, and forwards the visitor's user agent", async () => {
    const agentResponse = () =>
      new Response("# Answer", { headers: { "Content-Type": "text/markdown; charset=utf-8", "X-Agent-View": "markdown" } });

    let fetchMock = stubOrigin(agentResponse());
    let response = await worker.fetch(
      new Request("https://agents.weblaud.com/answers?ref=x", { headers: { Accept: "*/*", "User-Agent": "GPTBot/1.2" } }),
      env,
    );
    expect(fetchMock.mock.calls[0][0]).toBe("https://weblaud.com/answers?ref=x");
    expect(fetchMock.mock.calls[0][1]?.redirect).toBe("manual");
    expect(sentHeaders(fetchMock).get("X-Agent-View")).toBe("markdown");
    expect(sentHeaders(fetchMock).get("X-Mirror-User-Agent")).toBe("GPTBot/1.2");
    expect(sentHeaders(fetchMock).get("User-Agent")).toMatch(/^weblaud-agents-mirror/);
    expect(response.status).toBe(200);
    expect(response.headers.get("Cache-Control")).toContain("no-store");
    expect(response.headers.get("Vary")).toBe("Accept, User-Agent");
    expect(await response.text()).toBe("# Answer");

    vi.unstubAllGlobals();
    fetchMock = stubOrigin(agentResponse());
    response = await worker.fetch(
      new Request("https://agents.weblaud.com/answers", { headers: { Accept: "text/html,application/xhtml+xml,*/*;q=0.8" } }),
      env,
    );
    expect(sentHeaders(fetchMock).get("X-Agent-View")).toBe("lite");
  });

  it.each(["/", "/services"])("redirects %s to the corresponding origin page", async (path) => {
    stubOrigin(new Response("<html>services</html>", { headers: { "Content-Type": "text/html" } }));
    const response = await worker.fetch(new Request(`https://agents.weblaud.com${path}`), env);
    expect(response.status).toBe(302);
    expect(response.headers.get("Location")).toBe(`https://weblaud.com${path}`);
  });

  it("keeps origin redirects on the mirror and reports errors as plain text", async () => {
    stubOrigin(new Response(null, { status: 301, headers: { Location: "https://weblaud.com/answers" } }));
    const moved = await worker.fetch(new Request("https://agents.weblaud.com/answers/"), env);
    expect(moved.status).toBe(301);
    expect(moved.headers.get("Location")).toBe("https://agents.weblaud.com/answers");

    vi.unstubAllGlobals();
    stubOrigin(new Response("<html>404</html>", { status: 404, headers: { "Content-Type": "text/html" } }));
    const missing = await worker.fetch(new Request("https://agents.weblaud.com/answers/nope"), env);
    expect(missing.status).toBe(404);
    expect(missing.headers.get("Content-Type")).toBe("text/plain; charset=utf-8");
    expect(await missing.text()).toBe("Not Found: https://weblaud.com/answers/nope\n");
  });

  it("picks the view the same way as the site", () => {
    expect(mirrorView(null)).toBe("markdown");
    expect(mirrorView("*/*")).toBe("markdown");
    expect(mirrorView("text/markdown, text/html")).toBe("markdown");
    expect(mirrorView("text/html,*/*;q=0.8")).toBe("lite");
  });
});
