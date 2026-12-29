import { Link } from "react-router";
import { ArrowUpRight, Download } from "lucide-react";
import type { InsightLink } from "~/lib/types";
import { trackInsightLink } from "~/lib/analytics";

export function InsightAction({ slug, item, kind }: {
  slug: string;
  item: InsightLink;
  kind: "source" | "related" | "download" | "cta";
}) {
  const external = item.url.startsWith("https://");
  const props = {
    onClick: () => trackInsightLink(slug, kind),
    className: kind === "cta"
      ? "inline-flex min-h-12 items-center justify-center gap-3 rounded-xl bg-primary-solid px-5 py-3 text-center font-semibold text-white hover:bg-primary-solid-hover focus-visible:outline-2 focus-visible:outline-offset-4"
      : "inline-flex min-h-11 items-center gap-2 py-2 text-blue-300 underline decoration-blue-400/60 underline-offset-4 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4",
  };
  const label = <>
    {kind === "download" && <Download size={18} aria-hidden="true" className="shrink-0" />}
    <span className="[overflow-wrap:anywhere]">{item.label}</span>
    {(external || kind === "cta") && <ArrowUpRight size={18} aria-hidden="true" className="shrink-0" />}
  </>;
  if (external || kind === "download") {
    return <a {...props} href={item.url} download={kind === "download" || undefined}>{label}</a>;
  }
  return <Link {...props} to={item.url}>{label}</Link>;
}

export function ResourceList({ slug, items, kind }: {
  slug: string;
  items: InsightLink[];
  kind: "source" | "download" | "related";
}) {
  if (!items.length) return null;
  const title = { source: "Sources", download: "Downloads", related: "Related articles" }[kind];
  return (
    <section aria-label={title} className="space-y-3 border-t border-white/15 pt-6 font-barlow text-base">
      <h2 className="text-xl font-semibold">{title}</h2>
      <ul className={kind === "related" ? "grid gap-x-6 sm:grid-cols-2" : ""}>
        {items.map((item, index) => (
          <li key={index}><InsightAction slug={slug} item={item} kind={kind} /></li>
        ))}
      </ul>
    </section>
  );
}
