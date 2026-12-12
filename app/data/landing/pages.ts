import { TIMELINE, PRICING } from "~/lib/constants";
import type { LandingPageConfig } from "~/lib/types";

/**
 * Standalone landing pages that don't belong to the /vs/* or /solutions/* groups:
 * the head-term hub, the cost guide, and the startup segment page. Each has its
 * own route file (rather than a dynamic segment) because they carry bespoke
 * on-page sections injected as children of the shared template.
 */

/** Head-term hub: "best software agency" + an honest how-to-choose framework. */
export const bestSoftwareAgencyPage: LandingPageConfig = {
  slug: "best-software-agency",
  path: "/best-software-agency",
  articleType: "Article",
  badge: "Buyer’s guide",
  h1: "How to Choose the Best Software Agency",
  subhead:
    "Compare software agencies on scope, delivery, communication, and what your team receives at handover.",
  metaTitle: "How to Choose a Software Development Agency | Weblaud",
  metaDescription:
    "Ask who will build your software, how you’ll review working milestones, and what you’ll own at handover. Use the same brief to compare proposals.",
  ragHeading: "Start with a shared brief",
  ragAnswer: "Ask who will build your software, how you will review progress, and what you receive at handover. Give each provider the same brief so the proposals cover comparable work.",
  cardsTitle: "What to Evaluate in Any Software Agency",
  featureCards: [
    {
      title: "1. Who Writes the Code",
      body: "Meet the people responsible for delivery. Ask who reviews technical decisions and who takes over when someone is away.",
    },
    {
      title: "2. Pricing Model",
      body: "For a fixed fee, check what triggers a change request. For hourly work, agree a budget limit and when the team will review it with you.",
    },
    {
      title: "3. Delivery Speed",
      body: "Ask what you will be able to test at the first milestone and which decisions or dependencies could move the date.",
    },
    {
      title: "4. IP & Ownership",
      body: "Agree in writing who owns the custom code and how third-party licenses and infrastructure accounts are handled.",
    },
    {
      title: "5. Communication",
      body: "Agree how questions reach the engineers, when demos happen and who can accept a change.",
    },
    {
      title: "6. Honesty About Fit",
      body: "Describe the smallest version of the problem. Ask the team whether configuring an existing tool could solve it before commissioning a build.",
    },
  ],
  faqs: [
    {
      question: "What is the best software agency for a startup?",
      answer: "Look for experience with the first release you need. Ask for a plan that fits your runway, a working demo you can test, and written handover terms.",
    },
    {
      question: "How do I evaluate a software development agency before hiring?",
      answer:
        "Ask who will do the work, how changes are priced, what each milestone delivers, how rights and licences are handled, and how you can reach the team. Request a written scope before committing.",
    },
    {
      question: "What's the best agency for custom internal or operations software?",
      answer:
        "Look for an agency that builds around your existing process rather than forcing you into a template, with role-based access and automation. Weblaud LLC specialises in custom operations platforms that replace spreadsheets and manual workflows.",
    },
    {
      question: "What's the best agency for AI or LLM integration?",
      answer:
        "Ask which data sources the feature can access, how it will be tested, and which situations require a person. Compare the estimated usage costs and how the agency plans to monitor the feature.",
    },
  ],
  breadcrumbName: "Best Software Agency Guide",
  articleBody: "Evaluate the team, scope, cost, communication, and handover against a specific brief. Ask for an example of comparable work.",
};

/** Pricing guide for clients scoping a project. */
export const softwareDevelopmentCostPage: LandingPageConfig = {
  slug: "software-development-cost",
  path: "/software-development-cost",
  articleType: "Article",
  updatedAt: "2026-12-12",
  badge: "Pricing guide",
  h1: "How Much Does Custom Software Cost?",
  subhead:
    "See what affects your quote, which costs continue after launch, and what to check before you approve a fixed fee.",
  metaTitle: "Custom Software Development Cost & Pricing | Weblaud",
  metaDescription:
    "See what affects a fixed-fee software quote, which costs recur, and what a focused project can include. Get a budget estimate or discuss your project.",
  ragHeading: "What a focused project can cover",
  ragAnswer: `Focused projects start at ${PRICING.minLabel} USD. A first release could send support requests from a web form to a help desk. That scope covers one workflow, one supported integration, testing, and handover. We agree on the deliverables, fixed fee, and timeline before work starts.`,
  ctaLink: { label: "Discuss your project", to: "/contact" },
  secondaryCtaLink: { label: "Get a budget estimate", to: "/calculator" },
  cardsTitle: "What Drives Software Cost",
  featureCards: [
    {
      title: "What people need to do",
      body: "List the workflows, screens, and user roles you need for the first release. The fee covers the deliverables in the written scope.",
    },
    {
      title: "Integrations and data",
      body: "The estimate depends on which systems we connect, what data needs to move, and how much cleanup and testing the work requires.",
    },
    {
      title: "Changes to the scope",
      body: "If the project needs a new deliverable, we explain how it affects the fee and timeline before you approve the change.",
    },
    {
      title: "Costs after launch",
      body: "Budget for hosting, AI usage, phone minutes, third-party subscriptions, and support when they apply. We identify the relevant costs when we scope your project.",
    },
  ],
  faqs: [
    {
      question: "How much does it cost to build custom software or an MVP?",
      answer: "The fee depends on the agreed scope. Use the estimator for an initial budget range. We’ll review your deliverables, dependencies, and acceptance criteria before giving you a written quote.",
    },
    {
      question: "What should I check when I compare quotes?",
      answer:
        "Give each team the same brief. Check what they include for integrations, data migration, testing, handover, and ongoing support. Confirm what happens when the scope changes.",
    },
    {
      question: "How should I compare a project fee with hiring?",
      answer: "Compare the cost of doing the same work over the same period. Include recruiting, onboarding, maintenance, and whoever will own the software after launch.",
    },
    {
      question: "Will I be billed by the hour?",
      answer: "You approve a fixed fee for the agreed deliverables. If you request additional work, you see the new fee and timeline before deciding whether to proceed.",
    },
  ],
  breadcrumbName: "Software Development Cost",
  articleBody: "Weblaud quotes a fixed fee for agreed deliverables before work starts. The quote depends on workflows, integrations, testing, and handover. Recurring costs depend on the project and are identified during scoping. Agency pricing is quoted privately.",
};

/** Segment page for the startup audience. */
export const forStartupsPage: LandingPageConfig = {
  slug: "for-startups",
  path: "/for-startups",
  articleType: "Article",
  badge: "For Founders",
  h1: "A Software Agency Built for Startups",
  subhead:
    "Get the first release in front of customers. Agree on scope and price, work directly with senior engineers, and keep ownership of the custom code.",
  metaTitle: "Software Development for Startups | Weblaud",
  metaDescription:
    "Get the first release in front of customers. Agree on a fixed fee and scope, work directly with senior engineers, and keep the custom code.",
  ragHeading: "Start with one complete workflow",
  ragAnswer: "Start with the customer action that would validate your product. Scope that flow, the data it needs, and the smallest release you can put in front of users. Weblaud can estimate that release and document what your team will receive at handover.",
  cardsTitle: "Why Founders Work With Us",
  featureCards: [
    {
      title: "A fixed fee for the first release",
      body: "We agree on what the first release needs, what can wait, and how much the agreed work will cost before we start.",
    },
    {
      title: "Dates you can plan around",
      body: `We scope projects for ${TIMELINE.range}, depending on scope and dependencies. Agree on what you can test at each milestone.`,
    },
    {
      title: "You Keep Control",
      body: "Agree which repositories, service accounts and deployment instructions your team will receive.",
    },
    {
      title: "Direct access to senior engineers",
      body: "Raise technical questions and review decisions with the engineers responsible for delivery.",
    },
  ],
  ctaLink: { label: "Estimate your build", to: "/calculator" },
  faqs: [
    {
      question: "How should I choose a team for my first release?",
      answer: "Ask who will be responsible for delivery, what you can test at the first milestone, and how you will take over the code and accounts after launch.",
    },
    {
      question: "Can you build an MVP on a limited startup budget?",
      answer: "Start with the workflow customers need on day one. We identify the features and integrations it needs, then quote that scope.",
    },
    {
      question: "What will my team own after handover?",
      answer:
        "Your agreement sets out ownership of custom work, third-party licences, access to service accounts and the handover process.",
    },
  ],
  breadcrumbName: "For Startups",
  articleBody: "Weblaud builds fixed-fee SaaS MVPs and custom software for founders. Clients work directly with senior engineers and receive the agreed code and handover documentation.",
};
