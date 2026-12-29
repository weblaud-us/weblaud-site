import type { Route } from "./+types/home";
import { useState } from "react";
import { Link } from "react-router";
import BannerHome from "~/components/home/bannerHome";
import OurSpeciality from "~/components/home/ourSpeciality";
import WhyChooseUs from "~/components/home/whyChooseUs";
import TrustedPartnerships from "~/components/home/trustedPartnerships";
import OurSay from "~/components/home/ourSay";
import FAQ from "~/components/home/faq";
import LetsDiscuss from "~/components/home/letsDiscuss";
import FeaturedWork from "~/components/home/featuredWork";
import RoiCalculatorWidget from "~/components/home/RoiCalculatorWidget";
import BottleneckSelector from "~/components/home/bottleneckSelector";
import CoreCapabilities from "~/components/home/coreCapabilities";
import { DigitalPartnerFeature } from "~/components/services/DigitalPartnerFeature";
import { LazyBookingModal as BookingModal } from "~/components/ui/lazy-booking-modal";
import { Button } from "~/components/ui/button";
import { HOME_FAQS, HOME_PRICING_FAQ_ID } from "~/data/home-content";
import { COMPANY } from "~/lib/constants";
import { fetchOptional, resolveMediaUrl } from "~/lib/api.server";
import { optimizeMediaUrl } from "~/lib/media";
import { toProject, type BackendProject } from "~/lib/adapters/project.server";
import type { Testimonial } from "~/lib/types";

/** How many case studies the home page features. */
const FEATURED_PROJECT_COUNT = 3;

export async function loader() {
  const [backendTestimonials, backendProjects] = await Promise.all([
    fetchOptional<(Testimonial & { publicationApproved?: boolean })[]>("/testimonials", []),
    fetchOptional<BackendProject[]>("/projects", []),
  ]);
  const testimonials = backendTestimonials.filter((testimonial) => testimonial.publicationApproved === true && testimonial.isActive);
  const featuredProjects = backendProjects
    .filter((project) => project.publicationStatus === "verified")
    .slice(0, FEATURED_PROJECT_COUNT)
    .map(toProject)
    // Same card as /projects, which renders ~400 px wide.
    .map((p) => ({ ...p, image: optimizeMediaUrl(resolveMediaUrl(p.image), 800) }));
  return { testimonials, featuredProjects };
}

// No hero preload: the hero art is drawn in code (heroCoreDiagram), so the
// h1 is the LCP element and there is no image to fetch early.

export function headers() {
  return {
    "Cache-Control": "public, max-age=300, s-maxage=3600", // Cache in browser for 5 mins, CDN for 1 hour
  };
}

export function meta({ data }: Route.MetaArgs) {
  const title = "AI, Custom Software Development & Cybersecurity | Weblaud";
  const description = "Cut manual work with AI, build web and mobile apps you own, and address security risks with a one-time review or monthly cybersecurity support.";
  // Same array the FAQ section renders, so the schema matches the visible answers.
  const faqMainEntity = HOME_FAQS.map((faq) => ({
    "@type": "Question",
    name: faq.question,
    acceptedAnswer: {
      "@type": "Answer",
      text: faq.answer,
    },
  }));

  // Review JSON-LD from genuine, attributed client testimonials. Each maps to a
  // real named person who gave the quote — no AggregateRating / star score is
  // emitted, since that requires publicly verifiable ratings (see Clutch/Google),
  // and self-serving rating markup is discounted by search engines and AI crawlers.
  const testimonials = data?.testimonials ?? [];
  const reviewLd = testimonials
    .filter((t) => t.quote && t.authorName)
    .slice(0, 10)
    .map((t) => ({
      "script:ld+json": {
        "@context": "https://schema.org",
        "@type": "Review",
        itemReviewed: {
          "@type": "Organization",
          name: COMPANY.name,
          url: COMPANY.url,
        },
        author: {
          "@type": "Person",
          name: t.authorName,
          ...(t.authorTitle ? { jobTitle: t.authorTitle } : {}),
        },
        reviewBody: t.quote,
        ...(t.createdAt ? { datePublished: t.createdAt.slice(0, 10) } : {}),
      },
    }));

  return [
    { title },
    { name: "description", content: description },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { property: "og:type", content: "website" },
    { property: "og:url", content: "https://weblaud.com/" },
    { property: "og:image", content: "https://weblaud.com/og-image.jpg" },
    { property: "og:image:width", content: "1200" },
    { property: "og:image:height", content: "630" },
    { property: "og:image:alt", content: title },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: title },
    { name: "twitter:description", content: description },
    { name: "twitter:image", content: "https://weblaud.com/og-image.jpg" },
    {
      "script:ld+json": {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: faqMainEntity,
      },
    },
    ...reviewLd,
    { tagName: "link", rel: "canonical", href: "https://weblaud.com/" },
  ];
}

export default function Home({ loaderData }: Route.ComponentProps) {
  const [isBookingOpen, setIsBookingOpen] = useState(false);

  return (
    <>
      <BannerHome />
      <DigitalPartnerFeature />
      <FeaturedWork projects={loaderData.featuredProjects} />
      <OurSay testimonials={loaderData.testimonials} />
      <CoreCapabilities />

      <BottleneckSelector />
      <OurSpeciality />
      <WhyChooseUs />
      <TrustedPartnerships />
      <RoiCalculatorWidget />
      <FAQ
        faqs={HOME_FAQS}
        align="left"
        linkedAnswer={{
          itemId: HOME_PRICING_FAQ_ID,
          anchor: "pricing",
          actions: (
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <Button type="button" className="min-h-11 rounded-full bg-primary-solid px-5 font-barlow font-semibold text-white hover:bg-primary-solid-hover" onClick={() => setIsBookingOpen(true)}>
                Discuss your project
              </Button>
              <Button asChild variant="outline" className="min-h-11 rounded-full px-5 font-barlow font-semibold">
                <Link to="/calculator">Get a budget estimate</Link>
              </Button>
              <Link to="/software-development-cost" className="inline-flex min-h-11 items-center rounded-sm px-1 font-barlow text-sm font-semibold text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
                See pricing guide
              </Link>
            </div>
          ),
        }}
      />
      <LetsDiscuss />
      <BookingModal isOpen={isBookingOpen} onClose={() => setIsBookingOpen(false)} />
    </>
  );
}
