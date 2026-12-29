/**
 * A page's main content as plain blocks, rendered to Markdown or to zero-JS
 * semantic HTML for AI agents. docs.server.ts builds one AgentDoc per page
 * from the same data the React page renders; agent-view.test.tsx checks that
 * every block's text appears on the human page.
 */
import { formatIsoDate } from "~/lib/dates";

export type AgentLink = { label: string; url: string; description?: string };

export type AgentBlock =
  | { type: "heading"; text: string; level?: 2 | 3 }
  | { type: "paragraph"; text: string }
  | { type: "byline"; prefix: string; name: string; url?: string; suffix: string }
  | { type: "list"; items: string[]; ordered?: boolean }
  | { type: "facts"; items: { label: string; value: string; note?: string }[] }
  | { type: "cards"; items: { title: string; body: string }[]; ordered?: boolean }
  | { type: "table"; columns: string[]; rows: string[][] }
  | { type: "faqs"; items: { question: string; answer: string }[] }
  | { type: "links"; items: AgentLink[] }
  | {
      type: "answers";
      items: { question: string; url: string; persona: string; price?: string; turnaround?: string }[];
    };

export interface AgentDoc {
  /** The document <title>. */
  title: string;
  /** The page's H1. */
  heading: string;
  description: string;
  /** Absolute weblaud.com URL of the human page. */
  canonical: string;
  eyebrow?: string;
  updated?: { label: string; iso: string };
  blocks: AgentBlock[];
  /** The page's JSON-LD, embedded in the zero-JS HTML view. */
  jsonLd?: unknown[];
}

export const markdownUrl = (canonical: string) => `${canonical}.md`;

// ---------------------------------------------------------------------------
// Markdown
// ---------------------------------------------------------------------------

/** Escapes the characters that would turn copy into Markdown syntax. */
export function escapeMarkdown(text: string) {
  return text.replace(/([\\`*[\]<>])/g, "\\$1");
}

const escapeCell = (text: string) => escapeMarkdown(text).replace(/\|/g, "\\|").replace(/\n/g, " ");
const mdLink = ({ label, url }: AgentLink) => `[${escapeMarkdown(label)}](${url})`;
const yamlString = (value: string) => JSON.stringify(value);

/** Keep CMS names and roles on one line so they cannot create Markdown blocks. */
export function inlineMarkdown(text: string, url?: string) {
  const label = escapeMarkdown(text.replace(/\s+/g, " ")).replace(/([_~])/g, "\\$1");
  return url ? `[${label}](${url})` : label;
}

function blockToMarkdown(block: AgentBlock): string {
  switch (block.type) {
    case "heading":
      return `${block.level === 3 ? "###" : "##"} ${escapeMarkdown(block.text)}`;
    case "paragraph":
      return escapeMarkdown(block.text);
    case "byline":
      return `${inlineMarkdown(block.prefix)}${inlineMarkdown(block.name, block.url)}${inlineMarkdown(block.suffix)}`;
    case "list":
      return block.items.map((item, i) => `${block.ordered ? `${i + 1}.` : "-"} ${escapeMarkdown(item)}`).join("\n");
    case "facts":
      return block.items
        .map((item) => {
          const line = `- **${escapeMarkdown(item.label)}:** ${escapeMarkdown(item.value)}`;
          return item.note ? `${line}\n  ${escapeMarkdown(item.note)}` : line;
        })
        .join("\n");
    case "cards":
      return block.items
        .map((item, i) => `### ${block.ordered ? `${i + 1}. ` : ""}${escapeMarkdown(item.title)}\n\n${escapeMarkdown(item.body)}`)
        .join("\n\n");
    case "table": {
      const header = `| ${block.columns.map(escapeCell).join(" | ")} |`;
      const divider = `| ${block.columns.map(() => "---").join(" | ")} |`;
      const rows = block.rows.map((row) => `| ${row.map(escapeCell).join(" | ")} |`);
      return [header, divider, ...rows].join("\n");
    }
    case "faqs":
      return block.items.map((faq) => `### ${escapeMarkdown(faq.question)}\n\n${escapeMarkdown(faq.answer)}`).join("\n\n");
    case "links":
      return block.items
        .map((link) => `- ${mdLink(link)}${link.description ? `: ${escapeMarkdown(link.description)}` : ""}`)
        .join("\n");
    case "answers":
      return block.items
        .map((item) => {
          const lines = [`- ${mdLink({ label: item.question, url: item.url })}`, `  For: ${escapeMarkdown(item.persona)}.`];
          const facts = [
            item.price ? `Price: ${escapeMarkdown(item.price)}` : "",
            item.turnaround ? `Turnaround: ${escapeMarkdown(item.turnaround)}` : "",
          ].filter(Boolean);
          if (facts.length) lines.push(`  ${facts.join(" · ")}`);
          return lines.join("\n");
        })
        .join("\n");
  }
}

export function renderMarkdown(doc: AgentDoc, { frontmatter = true }: { frontmatter?: boolean } = {}) {
  const parts: string[] = [];
  if (frontmatter) {
    parts.push(
      [
        "---",
        `title: ${yamlString(doc.title)}`,
        `description: ${yamlString(doc.description)}`,
        `canonical: ${doc.canonical}`,
        ...(doc.updated ? [`updated: ${doc.updated.iso}`] : []),
        "---",
      ].join("\n"),
    );
  }
  if (doc.eyebrow) parts.push(escapeMarkdown(doc.eyebrow));
  parts.push(`# ${escapeMarkdown(doc.heading)}`);
  if (doc.updated) parts.push(`${doc.updated.label} ${formatIsoDate(doc.updated.iso)}`);
  parts.push(...doc.blocks.map(blockToMarkdown));
  if (frontmatter) parts.push(`Canonical page: ${doc.canonical}`);
  return `${parts.join("\n\n")}\n`;
}

// ---------------------------------------------------------------------------
// Zero-JS HTML
// ---------------------------------------------------------------------------

export function escapeHtml(text: string) {
  return text.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

/** JSON for a <script type="application/ld+json"> body; "<" can't close the tag. */
export const jsonLdScript = (data: unknown) =>
  `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>`;

const htmlLink = ({ label, url }: AgentLink) => `<a href="${escapeHtml(url)}">${escapeHtml(label)}</a>`;

function blockToHtml(block: AgentBlock): string {
  switch (block.type) {
    case "heading": {
      const tag = block.level === 3 ? "h3" : "h2";
      return `<${tag}>${escapeHtml(block.text)}</${tag}>`;
    }
    case "paragraph":
      return `<p>${escapeHtml(block.text)}</p>`;
    case "byline": {
      const name = block.url ? htmlLink({ label: block.name, url: block.url }) : escapeHtml(block.name);
      return `<p>${escapeHtml(block.prefix)}${name}${escapeHtml(block.suffix)}</p>`;
    }
    case "list": {
      const tag = block.ordered ? "ol" : "ul";
      return `<${tag}>${block.items.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</${tag}>`;
    }
    case "facts":
      return `<dl>${block.items
        .map(
          (item) =>
            `<dt>${escapeHtml(item.label)}</dt><dd>${escapeHtml(item.value)}</dd>${item.note ? `<dd class="note">${escapeHtml(item.note)}</dd>` : ""}`,
        )
        .join("")}</dl>`;
    case "cards": {
      const tag = block.ordered ? "ol" : "ul";
      return `<${tag} class="cards">${block.items
        .map((item) => `<li><h3>${escapeHtml(item.title)}</h3><p>${escapeHtml(item.body)}</p></li>`)
        .join("")}</${tag}>`;
    }
    case "table":
      return `<div class="table"><table><thead><tr>${block.columns
        .map((column) => `<th scope="col">${escapeHtml(column)}</th>`)
        .join("")}</tr></thead><tbody>${block.rows
        .map((row) => `<tr>${row.map((cell) => `<td>${escapeHtml(cell)}</td>`).join("")}</tr>`)
        .join("")}</tbody></table></div>`;
    case "faqs":
      return `<dl class="faqs">${block.items
        .map((faq) => `<dt>${escapeHtml(faq.question)}</dt><dd>${escapeHtml(faq.answer)}</dd>`)
        .join("")}</dl>`;
    case "links":
      return `<ul>${block.items
        .map((link) => `<li>${htmlLink(link)}${link.description ? `: ${escapeHtml(link.description)}` : ""}</li>`)
        .join("")}</ul>`;
    case "answers":
      return `<ul class="cards">${block.items
        .map((item) => {
          const facts = [
            item.price ? `Price: ${escapeHtml(item.price)}` : "",
            item.turnaround ? `Turnaround: ${escapeHtml(item.turnaround)}` : "",
          ].filter(Boolean);
          return `<li><h3>${htmlLink({ label: item.question, url: item.url })}</h3><p>For: ${escapeHtml(item.persona)}.</p>${
            facts.length ? `<p>${facts.join(" · ")}</p>` : ""
          }</li>`;
        })
        .join("")}</ul>`;
  }
}

const LITE_CSS = [
  ":root{color-scheme:light dark;--fg:#111;--muted:#555;--bg:#fff;--line:#ddd;--link:#0a5bd3}",
  "@media (prefers-color-scheme:dark){:root{--fg:#e8e8e8;--muted:#a3a3a3;--bg:#0b0b0b;--line:#2a2a2a;--link:#6cb6ff}}",
  "body{margin:0 auto;max-width:46rem;padding:1.5rem 1rem 3rem;font:16px/1.6 system-ui,-apple-system,Segoe UI,sans-serif;color:var(--fg);background:var(--bg)}",
  "a{color:var(--link)}h1{line-height:1.2;font-size:1.9rem}h2{margin-top:2.2rem;font-size:1.35rem}h3{font-size:1.05rem;margin:1.2rem 0 .3rem}",
  ".eyebrow,.updated,footer{color:var(--muted);font-size:.9rem}dt{font-weight:600;margin-top:.8rem}dd{margin:.2rem 0 0}dd.note{color:var(--muted)}",
  ".cards{padding-left:1.2rem}.table{overflow-x:auto}table{border-collapse:collapse;width:100%}th,td{border:1px solid var(--line);padding:.45rem .6rem;text-align:left;vertical-align:top}",
  "header,footer{border-color:var(--line)}header{padding-bottom:.8rem;border-bottom:1px solid var(--line)}footer{margin-top:3rem;padding-top:1rem;border-top:1px solid var(--line)}",
].join("");

export function renderLiteHtml(doc: AgentDoc) {
  const head = [
    '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1">',
    `<title>${escapeHtml(doc.title)}</title>`,
    `<meta name="description" content="${escapeHtml(doc.description)}">`,
    `<link rel="canonical" href="${escapeHtml(doc.canonical)}">`,
    `<link rel="alternate" type="text/markdown" href="${escapeHtml(markdownUrl(doc.canonical))}">`,
    `<style>${LITE_CSS}</style>`,
    ...(doc.jsonLd ?? []).map(jsonLdScript),
  ].join("\n");

  const article = [
    ...(doc.eyebrow ? [`<p class="eyebrow">${escapeHtml(doc.eyebrow)}</p>`] : []),
    `<h1>${escapeHtml(doc.heading)}</h1>`,
    ...(doc.updated
      ? [
          `<p class="updated">${escapeHtml(doc.updated.label)} <time datetime="${escapeHtml(doc.updated.iso)}">${escapeHtml(
            formatIsoDate(doc.updated.iso),
          )}</time></p>`,
        ]
      : []),
    ...doc.blocks.map(blockToHtml),
  ].join("\n");

  return `<!doctype html>
<html lang="en">
<head>
${head}
</head>
<body>
<header><a href="https://weblaud.com/">Weblaud</a></header>
<main>
<article>
${article}
</article>
</main>
<footer><p>Canonical page: <a href="${escapeHtml(doc.canonical)}">${escapeHtml(doc.canonical)}</a></p></footer>
</body>
</html>
`;
}
