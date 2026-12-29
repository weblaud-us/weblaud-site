import { useEffect } from "react";
import { Link } from "react-router";
import type { Route } from "./+types/insights.$slug";
import Discuss from "~/components/aboutUs/discuss";
import SectionBadge from "~/components/ui/section-badge";
import { RouteErrorBoundary } from "~/components/ui/error-page";
import { ApiError } from "~/lib/api.server";
import { loadInsight } from "~/lib/insights.server";
import { InsightAction, ResourceList } from "~/components/insights/InsightResources";
import { markdownAlternate, ORGANIZATION_ID } from "~/lib/schema-helpers";
import { WHITE_LABEL_PATH } from "~/lib/constants";
import { InsightBody } from "~/components/insights/InsightBody";
import { InsightImage } from "~/components/insights/InsightImage";
import { AuthorAvatar, AuthorName } from "~/components/insights/AuthorName";
import { isCompanyCredit, profileIdentity } from "~/lib/team-attribution";
import { getProduct, productOutboundUrl, productPath } from "~/data/products";
import { track, trackInsightLink } from "~/lib/analytics";
import { FiCheckCircle } from "react-icons/fi";
import {
  ChevronLeft,
  Clock,
  Calendar,
  BookOpen,
  Layers,
} from "lucide-react";

export function headers() {
  return { "Cache-Control": "private, no-store" };
}

export async function loader({ params }: Route.LoaderArgs) {
  try {
    const article = await loadInsight(params.slug);
    const product = getProduct(article.relatedProduct ?? undefined);
    return {
      product: product && {
        name: product.name,
        path: productPath(product.slug),
        action: product.slug === "laudline" ? "Explore the LaudLine pilot" : "Explore the LaudeAI trial",
        url: productOutboundUrl(product, `insights-${article.slug}`),
        slug: product.slug,
      },
      article,
    };
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) {
      throw new Response("Not Found", { status: 404 });
    }
    throw err;
  }
}

function articleISODate(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toISOString();
}

function formatPublishedDate(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  // timeZone: see insights.tsx — keeps server and browser on the same day.
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
}

export function meta({ data }: Route.MetaArgs) {
  const article = data?.article;
  if (!article) return [{ title: "Article Not Found | Weblaud LLC" }];

  const pageUrl = `https://weblaud.com/insights/${article.slug}`;
  const pageTitle = article.seoTitle || article.title;
  const description = article.seoDescription || article.summary;
  const coverImage = article.coverImage;
  const socialImage = coverImage?.url || "https://weblaud.com/og-image.jpg";
  const images = [coverImage, ...article.content.map((section) => section.image)]
    .flatMap((image) => image ? [image.url] : []);
  if (coverImage && /^https:\/\/weblaud\.com\/editorial\/2027\/\d{2}\/cover\.webp$/.test(coverImage.url)) {
    images.splice(1, 0, coverImage.url.replace(/cover\.webp$/, "cover-4x3.webp"),
      coverImage.url.replace(/cover\.webp$/, "cover-square.webp"));
  }
  const published = articleISODate(article.publishedAt);
  const modified = articleISODate(article.updatedAt) || published;
  const product = data.product;

  return [
    { title: pageTitle },
    { name: "description", content: description },
    ...(coverImage ? [{ name: "robots", content: "max-image-preview:large" }] : []),
    { property: "og:title", content: pageTitle },
    { property: "og:description", content: description },
    { property: "og:type", content: "article" },
    { property: "article:published_time", content: published },
    { property: "article:modified_time", content: modified },
    { property: "og:url", content: pageUrl },
    { property: "og:image", content: socialImage },
    ...(coverImage ? [
      { property: "og:image:alt", content: coverImage.alt },
      { property: "og:image:width", content: String(coverImage.width) },
      { property: "og:image:height", content: String(coverImage.height) },
      { name: "twitter:image:alt", content: coverImage.alt },
    ] : []),
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: pageTitle },
    { name: "twitter:description", content: description },
    { name: "twitter:image", content: socialImage },
    {
      "script:ld+json": {
        "@context": "https://schema.org",
        "@type": product ? "BlogPosting" : ["BlogPosting", "TechArticle"],
        headline: article.title,
        description,
        url: pageUrl,
        mainEntityOfPage: article.reviewer ? {
          "@type": "WebPage",
          "@id": pageUrl,
          reviewedBy: { "@type": "Person", name: article.reviewer.name, jobTitle: article.reviewer.role },
        } : pageUrl,
        ...(article.sources.length ? { citation: article.sources.map((item) => ({
          "@type": "CreativeWork", name: item.label, url: new URL(item.url, pageUrl).href,
        })) } : {}),
        inLanguage: "en",
        ...(images.length ? { image: images } : {}),
        datePublished: published,
        dateModified: modified,
        articleSection: article.category,
        about: product ? { "@type": "SoftwareApplication", name: product.name, url: `https://weblaud.com${product.path}` } : {
          "@type": "Thing",
          name: article.category,
        },
        author: isCompanyCredit(article.author.name) ? {
          "@type": "Organization",
          name: article.author.name,
          url: "https://weblaud.com/aboutus",
        } : {
          "@type": "Person",
          ...profileIdentity(article.author.profilePath),
          ...(article.author.avatarUrl && { image: article.author.avatarUrl }),
          name: article.author.name,
          jobTitle: article.author.role,
          worksFor: {
            "@type": "Organization",
            name: "Weblaud LLC",
            url: "https://weblaud.com",
          },
        },
        publisher: {
          "@type": "Organization",
          "@id": ORGANIZATION_ID,
          name: "Weblaud LLC",
          logo: {
            "@type": "ImageObject",
            url: "https://weblaud.com/favicon.png",
          },
        },
      },
    },
    {
      "script:ld+json": {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: "https://weblaud.com",
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Insights",
            item: "https://weblaud.com/insights",
          },
          {
            "@type": "ListItem",
            position: 3,
            name: article.title,
            item: pageUrl,
          },
        ],
      },
    },
    { tagName: "link", rel: "canonical", href: pageUrl },
    markdownAlternate(pageUrl),
  ];
}

export function ErrorBoundary() {
  return (
    <RouteErrorBoundary
      notFound={{
        badge: "Article not found",
        title: "That article isn't here.",
        description:
          "The engineering insight you requested doesn't exist or may have been moved. Have a read through our latest writing instead.",
        primaryAction: { label: "Back to Insights", to: "/insights" },
        suggestions: [
          { label: "Our Services", to: "/services" },
          { label: "Our Projects", to: "/projects" },
          { label: "Contact Us", to: "/contact" },
        ],
      }}
    />
  );
}

export default function ArticleDetail({ loaderData }: Route.ComponentProps) {
  const { article, product } = loaderData;
  const forAgencies = /\bwhite[- ]label\b|\bagenc(?:y|ies)\b/i.test(article.title) ||
    article.content.some(({ text }) => text.includes(`](${WHITE_LABEL_PATH}`));

  const updated = articleISODate(article.updatedAt);
  const published = articleISODate(article.publishedAt);
  const showUpdated = updated.slice(0, 10) > published.slice(0, 10);
  const security = [12, 27, 28, 29, 30].includes(article.articleNumber ?? 0);
  const cta = article.cta ?? (security ? { label: "Discuss a security review", url: "/solutions/cybersecurity" } : undefined);

  useEffect(() => {
    if (!window.location.hash) window.scrollTo(0, 0);
  }, [article.slug]);

  return (
    <div className="min-h-screen bg-black text-white pt-28 sm:pt-32 md:pt-36 relative overflow-hidden">
      {/* Ambient Background Glows */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 right-0 w-[550px] h-[550px] bg-primary/10 rounded-full blur-[130px]" />
        <div className="absolute bottom-0 left-0 w-[550px] h-[550px] bg-blue-600/10 rounded-full blur-[130px]" />
      </div>

      <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-12 sm:space-y-14">
        {/* Navigation & Header */}
        <div className="space-y-6">
          {/* Top Bar with Badge on left and Back Link on right */}
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <SectionBadge
              icon={<BookOpen className="w-3.5 h-3.5" />}
              text={product ? "Product Insight" : security ? "Security Guide" : forAgencies ? "Agency Guide" : "Guide"}
              badgeLabel={article.category}
              color="#0a84ff"
            />

            <Link
              to="/insights"
              className="inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 rounded-xl bg-white/[0.03] border border-white/[0.08] hover:border-white/20 text-gray-300 hover:text-white text-xs font-barlow font-medium transition-all duration-300 group shrink-0"
            >
              <ChevronLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform text-white shrink-0" />
              <span className="sm:hidden">Back</span>
              <span className="hidden sm:inline">Back to Insights Hub</span>
            </Link>
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold font-barlow text-white tracking-tight leading-[1.15]">
            {article.title}
          </h1>

          <p className="text-base sm:text-lg text-gray-300 font-barlow leading-relaxed">
            {article.summary}
          </p>

          {/* Author & Publication Meta Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 pt-5 border-t border-white/[0.08]">
            <div className="flex items-center gap-3">
              <AuthorAvatar author={article.author} />
              <div className="text-sm font-barlow">
                <p className="font-semibold text-white text-sm">
                  <AuthorName author={article.author} />
                </p>
                <p className="text-gray-300">{article.author.role}</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm font-barlow text-gray-300">
              <span className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-primary" />
                <time dateTime={published}>Published {formatPublishedDate(article.publishedAt)}</time>
              </span>
              {showUpdated && <time dateTime={updated}>Updated {formatPublishedDate(article.updatedAt)}</time>}
              <span className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-primary" />
                <span>{article.readTime}</span>
              </span>
            </div>
          </div>
          {article.reviewer && (
            <p className="text-sm text-gray-300">Reviewed by <strong>{article.reviewer.name}</strong>, {article.reviewer.role}</p>
          )}
        </div>

        {article.coverImage && <InsightImage image={article.coverImage} variant="hero" />}

        {/* Direct answer */}
        {article.directAnswer && (
          <section className="bg-gradient-to-r from-primary/15 via-blue-900/10 to-transparent border-l-4 border-primary p-6 sm:p-8 rounded-r-3xl shadow-xl">
            <h2 className="text-xs uppercase font-barlow font-bold tracking-widest text-primary mb-2">
              Direct answer
            </h2>
            <p className="text-white font-barlow text-base sm:text-lg leading-relaxed font-medium">
              {article.directAnswer}
            </p>
          </section>
        )}

        {/* Key Takeaways Card */}
        {article.keyTakeaways && article.keyTakeaways.length > 0 && (
          <section className="relative space-y-4 overflow-hidden rounded-2xl border border-white/10 bg-[#0e0e0e] p-4 sm:p-6 md:p-8">
            {/* Subtle top-right ambient light */}
            <div className="absolute -top-16 -right-16 w-36 h-36 bg-primary/10 rounded-full blur-2xl pointer-events-none" />

            <div className="flex items-center justify-between gap-2.5 pb-3.5 sm:pb-4 border-b border-white/[0.06] relative z-10">
              <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
                <Layers className="w-4 h-4 text-primary shrink-0" />
                <h2 className="text-sm sm:text-lg md:text-xl font-bold font-barlow text-white tracking-tight leading-snug">
                  Key takeaways
                </h2>
              </div>
              <span className="font-mono text-[10px] sm:text-[11px] font-semibold px-2 sm:px-2.5 py-0.5 rounded-full bg-primary/15 border border-primary/30 text-primary shrink-0 whitespace-nowrap">
                {article.keyTakeaways.length} Highlights
              </span>
            </div>

            <ul className="grid gap-2.5 sm:gap-3 pt-1 relative z-10">
              {article.keyTakeaways.map((takeaway, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-3 sm:gap-3.5 p-3.5 sm:p-4 rounded-xl bg-black/60 border border-white/[0.12] hover:border-primary/50 hover:bg-black/80 transition-all duration-300 group"
                >
                  <div className="w-5 h-5 sm:w-6 sm:h-6 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0 mt-0.5 group-hover:bg-primary/20 transition-colors">
                    <FiCheckCircle className="text-primary text-xs sm:text-sm" />
                  </div>
                  <span className="text-gray-200 font-barlow text-base leading-relaxed">
                    {takeaway}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}

        <ResourceList slug={article.slug} kind="download" items={article.downloads} />

        {article.content.length >= 5 && (
          <nav aria-label="On this page" className="border-y border-white/15 py-6 font-barlow">
            <p className="mb-3 text-lg font-semibold">On this page</p>
            <ol className="grid gap-x-6 sm:grid-cols-2">
              {article.content.map(({ heading }, idx) => (
                <li key={idx}>
                  <a href={`#section-${idx + 1}`} className="flex min-h-11 items-center gap-3 py-2 text-blue-300 hover:underline focus-visible:outline-2 focus-visible:outline-blue-400">
                    <span aria-hidden="true" className="font-mono text-xs text-gray-400">{String(idx + 1).padStart(2, "0")}</span>
                    {heading}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        )}

        <div className="space-y-12" onClickCapture={(event) => {
          if (event.target instanceof Element && event.target.closest("a[href]")) trackInsightLink(article.slug, "context");
        }}>
          {article.content.map((section, idx) => (
            <section key={idx} className="space-y-3.5 sm:space-y-4">
              <div className="flex items-start gap-3 sm:gap-3.5 pb-3 sm:pb-4 border-b border-white/[0.08]">
                <span className="inline-flex items-center justify-center w-7 h-7 sm:w-8 sm:h-8 rounded-lg sm:rounded-xl bg-white/[0.03] border border-white/[0.08] text-primary font-mono text-[11px] sm:text-xs font-bold shrink-0 mt-0.5">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <h2 id={`section-${idx + 1}`} tabIndex={-1} className="scroll-mt-32 text-lg sm:text-xl md:text-2xl font-bold text-white font-barlow tracking-tight leading-snug">
                  {section.heading}
                </h2>
              </div>
              <InsightBody text={section.text} heading={section.heading} />
              {section.image && <InsightImage image={section.image} />}
            </section>
          ))}
        </div>

        <ResourceList slug={article.slug} kind="source" items={article.sources} />
        {cta ? (
          <aside className="rounded-2xl border border-blue-500/30 bg-blue-500/5 p-5 font-barlow sm:p-7">
            <InsightAction item={cta} slug={article.slug} kind="cta" />
          </aside>
        ) : product ? (
          <aside className="rounded-2xl border border-primary/30 bg-[#0c1424] p-5 sm:p-7">
            <h2 className="font-barlow text-xl font-bold">Explore {product.name}</h2>
            <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-3">
              <a
                href={product.url}
                onClick={() => track("insight_product_click", { article: article.slug, product: product.slug })}
                className="rounded-full bg-primary-solid px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-solid-hover"
              >
                {product.action}
              </a>
              <Link to={product.path} className="text-sm text-primary hover:underline">Product details</Link>
            </div>
          </aside>
        ) : (
        <aside className="mt-10 sm:mt-12 rounded-2xl p-5 sm:p-6 border border-primary/30 bg-gradient-to-br from-[#0c1424] via-[#090e1a] to-[#070707] flex flex-col sm:flex-row sm:items-center gap-4 justify-between">
          <div>
            <p className="text-white font-barlow font-bold text-base sm:text-lg">
              {forAgencies ? "Have a project in mind for a client?" : "How does your own site score?"}
            </p>
            <p className="text-gray-400 font-barlow text-xs sm:text-sm mt-1">
              {forAgencies
                ? "Send us the goal and deadline. We’ll scope a paid pilot and quote your agency privately."
                : "Free speed, SEO and accessibility audit with Google Lighthouse — results in under a minute."}
            </p>
          </div>
          <Link
            onClick={() => trackInsightLink(article.slug, "cta")}
            to={forAgencies ? `${WHITE_LABEL_PATH}#project-brief` : "/audit"}
            className="inline-flex items-center justify-center px-5 py-2.5 rounded-full bg-primary-solid text-white font-barlow font-semibold text-sm hover:bg-primary-solid-hover transition-colors shrink-0"
          >
            {forAgencies ? "Share a brief" : "Run free audit"}
          </Link>
        </aside>
        )}

        {["dedicated-engineering-pods-vs-freelancers-agencies-roi", "accelerating-enterprise-time-to-market-agile-sprints"].includes(article.slug) && (
          <p className="mt-8 text-gray-300">Need engineering capacity for a client milestone? <Link className="text-primary underline" to="/white-label-development">See how agency delivery works</Link>.</p>
        )}

        <ResourceList slug={article.slug} kind="related" items={article.related} />

        {/* Author Bio Card & Return Link */}
        <div className="rounded-2xl p-4 sm:p-5 bg-[#0e0e0e] border border-[#1f1f1f] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3.5 sm:gap-4 mt-10 sm:mt-12">
          <div className="flex items-center gap-3 text-left">
            <AuthorAvatar author={article.author} size={40} />
            <div className="min-w-0">
              <h3 className="font-bold text-white font-barlow text-sm">
                Published by <AuthorName author={article.author} />
              </h3>
              <p className="text-sm text-gray-400 font-barlow">
                {isCompanyCredit(article.author.name) ? article.author.role : `${article.author.role} at Weblaud LLC`}
              </p>
            </div>
          </div>

          <Link
            to="/insights"
            className="inline-flex items-center justify-center w-full sm:w-auto px-4 py-2 rounded-xl bg-primary-solid text-white font-barlow font-semibold text-xs hover:bg-primary-solid-hover transition-all duration-300 shadow-md shadow-blue-500/20 shrink-0 hover:-translate-y-0.5"
          >
            <span>More insights</span>
          </Link>
        </div>
      </article>

      <Discuss />
    </div>
  );
}
