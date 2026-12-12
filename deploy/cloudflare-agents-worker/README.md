# agents.weblaud.com Worker

A read-only mirror of weblaud.com for AI agents.

- **Pages with an agent view** (`/answers`, every answer, service and guide pages, product pages) come back as Markdown. Browsers, which send `Accept: text/html`, get zero-JS semantic HTML instead.
- **Machine files and static assets** pass through at their original paths, including `/llms.txt`, `/llms-full.txt`, `/robots.txt` and `/sitemap.xml`.
- **Every other path** redirects (302) to the same path on weblaud.com.

The origin builds the agent views (`app/lib/agent-view`). The Worker only chooses a view and forwards the request with an `X-Agent-View` header.

## Why the content is safe for search

Every agent-view response comes from the same data as the human page. `agent-view.test.tsx` fails if any text in a view is missing from the rendered page.

Every response also points back to weblaud.com through `Link: <https://weblaud.com/...>; rel="canonical"` (and a `<link rel="canonical">` in the HTML view). Search engines therefore treat the mirror as a copy of weblaud.com, not as a second site.

## Deploy

You need a Cloudflare login on the account that holds the weblaud.com zone.

```sh
cd weblaud-site/deploy/cloudflare-agents-worker
npx wrangler login
npx wrangler deploy
```

`custom_domain = true` in `wrangler.toml` creates the `agents.weblaud.com` DNS record and its certificate. Deploy the site first: the Worker needs an origin that already serves agent views.

## Verify

```sh
curl -i https://agents.weblaud.com/                       # 302 to the canonical homepage
curl -i https://agents.weblaud.com/answers                # Markdown, X-Agent-View: markdown
curl -i -H "Accept: text/html" https://agents.weblaud.com/answers   # zero-JS HTML
curl -i https://agents.weblaud.com/services               # 302 to weblaud.com/services
```

After it works, add a line about the mirror to `app/routes/llms.txt.ts` under "Markdown and next steps", for example:

> `- Agent mirror: https://agents.weblaud.com (Markdown for every page with an agent view)`

## Roll back

Run `npx wrangler delete weblaud-agents`, or remove the custom domain under **Workers & Pages → weblaud-agents → Settings → Domains & Routes**. weblaud.com itself is not affected.

## Notes

- **Bot rules:** requests to the mirror pass through the weblaud.com zone's security settings. If AI agents get 403 responses, check **Security → Bots / AI Crawl Control** and allow the Search and Agent crawler categories.
- **Caching:** Negotiated pages send `Cache-Control: private, no-store` and vary by `Accept` and `User-Agent`. The origin also varies by the Worker's `X-Agent-View` override. CDN rules must honor the origin's cache policy.
- **Local test:** the Worker uses standard web APIs only. Its tests run with the site's suite (`npm test`), and `npx wrangler dev` runs it locally against `ORIGIN`.
