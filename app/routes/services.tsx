import { Link } from "react-router";
import { ArrowRight, PanelsTopLeft, PhoneCall, ShieldCheck, Workflow } from "lucide-react";
import { COMPANY, WHITE_LABEL_PATH } from "~/lib/constants";
import type { Route } from "./+types/services";
import BannerOurServices from "~/components/services/bannerOurServices";
import OurServices from "~/components/services/ourServices";
import Discuss from "~/components/aboutUs/discuss";
import FAQ, { type FaqItem } from "~/components/home/faq";
import SolutionLinks from "~/components/services/solutionLinks";
import { DigitalPartnerFeature, PARTNER_SUMMARY } from "~/components/services/DigitalPartnerFeature";
import {
  AI_WORKFLOW_AUTOMATION_PATH,
  AI_VOICE_RECEPTIONISTS_PATH,
  CYBERSECURITY_PATH,
  CYBERSECURITY_QUOTE_PATH,
  DIGITAL_PARTNER_PATH,
} from "~/data/landing/links";
import { fetchOptional, resolveMediaUrl } from "~/lib/api.server";
import { optimizeMediaUrl } from "~/lib/media";
import type { AdminService } from "~/lib/types";

const SERVICE_SECTIONS = [
  {
    id: "workflow-automation",
    path: AI_WORKFLOW_AUTOMATION_PATH,
    icon: <Workflow className="size-10" />,
    title: "AI workflow automation",
    description:
      "Cut rekeying and manual follow-ups. We can pull information from forms, emails, and documents, route it to the right person, and update the tools your team uses.",
    detail:
      "Start with one repeatable workflow. We agree which steps run automatically and which exceptions go to a person.",
    links: [
      { label: "Explore workflow automation", to: AI_WORKFLOW_AUTOMATION_PATH },
      { label: "Discuss an automation", to: "/contact" },
    ],
  },
  {
    id: "ai-receptionists",
    path: AI_VOICE_RECEPTIONISTS_PATH,
    icon: <PhoneCall className="size-10" />,
    title: "24/7 AI receptionists",
    description:
      "Give callers an answer when your team is busy or closed. A voice receptionist can collect details, book appointments in a connected calendar, and send call summaries to staff.",
    detail:
      "Set the hours, questions, and booking rules. Agree when the receptionist should transfer the call or take a message.",
    links: [
      { label: "Explore AI receptionists", to: AI_VOICE_RECEPTIONISTS_PATH },
      { label: "See how LaudLine works", to: "/products/laudline" },
    ],
  },
  {
    id: "web-and-mobile",
    icon: <PanelsTopLeft className="size-10" />,
    title: "Web and mobile apps",
    description:
      "Give customers or field staff a reliable way to sign up, book, pay, or work on the go. We scope the screens, backend, and integrations around the first release people need.",
    detail:
      "For SaaS, that can mean accounts, permissions, and billing. For mobile, we can use one Flutter codebase for iOS and Android.",
    links: [
      { label: "Explore SaaS MVP development", to: "/solutions/saas-mvp" },
      { label: "Explore mobile app development", to: "/solutions/mobile-apps" },
    ],
  },
  {
    id: "cybersecurity",
    path: CYBERSECURITY_PATH,
    icon: <ShieldCheck className="size-10" />,
    title: "Cybersecurity",
    description:
      "Find out which risks to address first in your web apps, APIs, and cloud settings. We can help fix the issues you choose and verify the changes.",
    detail:
      "Start with a one-time review. Optional monthly support includes recurring checks, patch assistance, and a progress report.",
    links: [
      { label: "Explore cybersecurity", to: CYBERSECURITY_PATH },
      { label: "Request a security quote", to: CYBERSECURITY_QUOTE_PATH },
    ],
  },
];

// These exact strings came from the original service seed. Keep CMS edits while
// covering environments that have yet to publish the reviewed service copy.
const ORIGINAL_SERVICE_TITLES = new Map([
  ["Dedicated Senior Engineering Pods", "Engineering Support"],
  ["Real-Time Infrastructure & Streaming", "Real-Time Systems & Streaming"],
  ["Production AI & LLM Integration", "AI Features & Workflow Integration"],
  ["Cross-Platform Mobile & API Systems", "Mobile Applications & APIs"],
  ["Scalable Web App & SaaS Engineering", "Web Applications & SaaS"],
  ["Custom Operations Platforms & ERPs", "Operations Platforms & Portals"],
]);

const ORIGINAL_SERVICE_DESCRIPTIONS = new Map([
  [
    "Embed senior engineers directly into your sprints. We adapt to your toolchain, culture, and cadence with elite engineering velocity.",
    "Bring engineers into your delivery team for a defined milestone. Agree on responsibilities and how you’ll review the work.",
  ],
  [
    "Self-hosted voice, video, and messaging infrastructure on your own cloud — eliminating expensive per-minute SaaS vendor billing.",
    "Add voice, video, messaging, or live updates to your app. Plan hosting around your traffic and operating costs.",
  ],
  [
    "Embed production-ready AI models into your software in a 2 to 4 week fixed-scope sprint — measurable output with zero hype.",
    "Add document processing, search, or a knowledge assistant to the tools your team uses. Evaluate the feature on representative tasks.",
  ],
  [
    "Native-performing iOS & Android apps built from a unified codebase, bundled with robust cloud APIs and administrative backends.",
    "Build an app for iOS and Android from one codebase. Scope the API, offline access, and admin tools it needs.",
  ],
  [
    "High-performance web apps built to scale from day one — blazing fast response times, SEO-optimized frontends, and resilient database architectures.",
    "Launch a customer-facing web app with the accounts, permissions, and billing it needs.",
  ],
  [
    "We build the core back-office software your business runs on — automating billing, inventory, multi-branch reporting, and fine-grained access control.",
    "Give staff one place to manage billing, inventory, approvals, and reporting across locations.",
  ],
]);

const ORIGINAL_SERVICE_FEATURES = new Map([
  ["Direct Slack/Teams integration & daily standups", "Direct communication and an agreed review schedule"],
  ["Transparent sprint billing & weekly milestone demos", "Written scope, fixed fee, and milestone reviews"],
  ["Automated DevOps, CI/CD, backups & 99.9% uptime", "Deployment, monitoring, and recovery planning"],
  ["Load-tested, fully documented & zero vendor lock-in", "Load testing, documentation, and handover as agreed"],
  ["AI assistants trained securely on your private data", "Knowledge assistants using approved data sources and permissions"],
  ["Rigorous evaluation frameworks & full ownership", "Representative test cases and documented handover"],
  ["Single Flutter codebase for iOS, Android & Web", "One Flutter codebase for iOS and Android"],
  ["Turnkey App Store & Google Play deployment", "Device testing and app-store submission support"],
  ["Production CI/CD pipelines & zero-downtime deploys", "Automated tests and release pipelines"],
]);

// These same answers are visible below and emitted as FAQPage JSON-LD.
const SERVICES_FAQS: FaqItem[] = [
  {
    _id: "services-faq-1",
    question: "What services does Weblaud LLC provide?",
    answer:
      "We build AI workflows, voice receptionists, knowledge assistants, operations portals, B2B web apps, and cross-platform mobile apps. We also offer cybersecurity reviews and deliver projects for agency partners. Digital Partnership gives you one manager for ongoing marketing, software, automation and security work.",
  },
  {
    _id: "services-faq-2",
    question: "How do you price projects?",
    answer:
      "We agree on the deliverables, fixed fee, and timeline before work starts. We identify hosting, AI usage, phone charges, and support costs separately when they apply.",
  },
  {
    _id: "services-faq-3",
    question: "Can you work with the systems we already use?",
    answer:
      "Yes, when the tools provide the access the workflow needs. We check your APIs, data, and permissions before we price the integration.",
  },
  {
    _id: "services-faq-4",
    question: "Can you support the software after launch?",
    answer:
      "Yes. We scope monitoring, backups, maintenance, and response targets with you before handover.",
  },
  {
    _id: "services-faq-5",
    question: "Can you review the security of an existing app?",
    answer:
      "Yes. We agree on which apps, APIs, and cloud resources you authorize us to review and quote a fixed fee. You get a prioritized list of findings. We can include fixes and verification in the scope and quote monthly support separately.",
  },
];

export async function loader() {
  const services = await fetchOptional<AdminService[]>("/services", []);
  return {
    services: services.map((service) => ({
      ...service,
      title: ORIGINAL_SERVICE_TITLES.get(service.title) ?? service.title,
      description: ORIGINAL_SERVICE_DESCRIPTIONS.get(service.description) ?? service.description,
      features: service.features.map((feature) => ORIGINAL_SERVICE_FEATURES.get(feature) ?? feature),
      image: optimizeMediaUrl(resolveMediaUrl(service.image), 320),
    })),
  };
}

export function headers() {
  return {
    "Cache-Control": "public, max-age=300, s-maxage=3600",
  };
}

export function meta(_: Route.MetaArgs) {
  const title = "Software Engineering & Cybersecurity Services | Weblaud";
  const description = "Explore Digital Partnership, AI automation, web and mobile apps, and cybersecurity reviews. Get a quote for a project or ongoing support.";
  return [
    { title },
    {
      name: "description",
      content:
        description,
    },
    {
      property: "og:title",
      content: title,
    },
    {
      property: "og:description",
      content:
        description,
    },
    { property: "og:type", content: "website" },
    { property: "og:url", content: "https://weblaud.com/services" },
    { property: "og:image", content: "https://weblaud.com/og-image.jpg" },
    { property: "og:image:alt", content: "Weblaud Services" },
    { name: "twitter:card", content: "summary_large_image" },
    {
      name: "twitter:title",
      content: title,
    },
    {
      name: "twitter:description",
      content:
        description,
    },
    { name: "twitter:image", content: "https://weblaud.com/og-image.jpg" },
    {
      "script:ld+json": {
        "@context": "https://schema.org",
        "@type": "ItemList",
        name: "Weblaud LLC Software Engineering and Cybersecurity Services",
        itemListElement: [
          { "@type": "Service", name: "Digital Partnership", description: PARTNER_SUMMARY, url: `${COMPANY.url}${DIGITAL_PARTNER_PATH}` },
          ...SERVICE_SECTIONS.map(({ id, path, title, description }) => ({
            "@type": "Service",
            name: title,
            description,
            url: `${COMPANY.url}${path ?? `/services#${id}`}`,
          })),
          { "@type": "Service", name: "Custom operations software", url: `${COMPANY.url}/solutions/operations-software` },
          { "@type": "Service", name: "AI knowledge assistants and integration", url: `${COMPANY.url}/solutions/ai-integration` },
          { "@type": "Service", name: "Real-time software development", url: `${COMPANY.url}/solutions/realtime-infrastructure` },
          { "@type": "Service", name: "White-label development for agencies", url: `${COMPANY.url}${WHITE_LABEL_PATH}` },
        ],
      },
    },
    {
      "script:ld+json": {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: SERVICES_FAQS.map((faq) => ({
          "@type": "Question",
          name: faq.question,
          acceptedAnswer: { "@type": "Answer", text: faq.answer },
        })),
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
            name: "Services",
            item: "https://weblaud.com/services",
          },
        ],
      },
    },
    { tagName: "link", rel: "canonical", href: "https://weblaud.com/services" },
  ];
}

const Services = ({ loaderData }: Route.ComponentProps) => {
  return (
    <>
      <BannerOurServices />
      <DigitalPartnerFeature />
      <OurServices sections={SERVICE_SECTIONS} services={loaderData.services} />
      <section aria-labelledby="agency-partnership-heading" className="bg-black px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 rounded-2xl border border-primary/25 bg-card-bg p-5 sm:flex-row sm:items-center sm:justify-between sm:p-7">
          <div>
            <h2 id="agency-partnership-heading" className="font-barlow text-xl font-bold text-white sm:text-2xl">
              Have a client project in mind?
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-gray-400 sm:text-base">
              Your agency leads the client relationship. Weblaud scopes and builds the app, portal, or automation under your brand.
            </p>
          </div>
          <Link to={WHITE_LABEL_PATH} className="inline-flex min-h-11 shrink-0 items-center gap-2 self-start rounded-md font-barlow font-semibold text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary sm:self-auto">
            Explore white-label development <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </section>
      <SolutionLinks />
      <FAQ faqs={SERVICES_FAQS} />
      <Discuss />
    </>
  );
};

export default Services;
