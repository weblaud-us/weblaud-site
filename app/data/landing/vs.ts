import { COMPANY_LOCATION_COPY } from "~/lib/constants";
import type { LandingPageConfig } from "~/lib/types";

/** Buyer guides for comparing delivery arrangements. */
export const vsPages: LandingPageConfig[] = [
  {
    slug: "in-house-engineers",
    path: "/vs/in-house-engineers",
    badge: "Delivery guide",
    h1: "Hiring in-house or scoping a software project",
    subhead: "Bring a defined release to Weblaud when your team needs delivery capacity. Hiring can make sense when your roadmap requires an ongoing engineering role.",
    metaTitle: "Hiring in-house or scoping a software project | Weblaud",
    metaDescription: "Bring a defined release to Weblaud when your team needs delivery capacity. Hiring can make sense when your roadmap requires an ongoing engineering role.",
    ragHeading: "How to decide",
    ragAnswer: "A project fee and a salary cover different periods and responsibilities. Compare the cost of delivering and supporting the same scope over the same period. Include recruiting, onboarding, and the time your team will spend on reviews.",
    cardsTitle: "Questions for the proposal",
    featureCards: [
      { title: "Continuity", body: "List the work that continues after release, including on-call coverage and product changes. If you start with a project, agree on who takes over the code, accounts, and maintenance." },
      { title: "Time to first release", body: "Compare recruitment and onboarding time with the time a partner needs to understand the system." },
    ],
    faqs: [
      {
        question: "When does hiring make sense?",
        answer: "Consider the work after launch. An ongoing stream of product decisions and maintenance may justify a permanent role."
      }
    ],
    breadcrumbName: "Hiring in-house or scoping a software project",
    articleBody: "Bring a defined release to Weblaud when your team needs delivery capacity. Hiring can make sense when your roadmap requires an ongoing engineering role. A project fee and a salary cover different periods and responsibilities. Compare the cost of delivering and supporting the same scope over the same period."
  },
  {
    slug: "traditional-agencies",
    path: "/vs/traditional-agencies",
    badge: "Delivery guide",
    h1: "Choosing a software delivery partner",
    subhead: "Compare how each partner scopes the work, handles changes, and supports your team after launch. Agencies can also bring Weblaud in behind the scenes for a specific build.",
    metaTitle: "Choosing a software delivery partner | Weblaud",
    metaDescription: "Compare how each partner scopes the work, handles changes, and supports your team after launch. Agencies can also bring Weblaud in behind the scenes for a specific build.",
    ragHeading: "How to decide",
    ragAnswer: "Agree on one workflow, the acceptance criteria, exclusions, delivery dates, and who handles questions after handover.",
    cardsTitle: "Questions for the proposal",
    featureCards: [
      { title: "Who talks to the client?", body: "Agree who presents demos, gathers feedback and signs off changes. Specify when the engineers can join a client call." },
      { title: "What can you quote?", body: "Ask for a partner price with exclusions and review rounds so you can prepare your own client proposal." },
    ],
    ctaLink: {
      label: "Scope a client project",
      to: "/white-label-development"
    },
    faqs: [
      {
        question: "Can another agency bring Weblaud into a client project?",
        answer: "Yes. Share a brief without identifying the client. Your team owns client communication and decides what to charge."
      }
    ],
    breadcrumbName: "Choosing a software delivery partner",
    articleBody: "Compare how each partner scopes the work, handles changes, and supports your team after launch. Agencies can also bring Weblaud in behind the scenes for a specific build. Agree on one workflow, the acceptance criteria, exclusions, delivery dates, and who handles questions after handover."
  },
  {
    slug: "offshore-developers",
    path: "/vs/offshore-developers",
    badge: "Delivery guide",
    h1: "Evaluating a remote development team",
    subhead: "Ask each team to describe its working hours, review process, and handover. Use a small working milestone to evaluate delivery before committing to a larger scope.",
    metaTitle: "Evaluating a remote development team | Weblaud",
    metaDescription: "Ask each team to describe its working hours, review process, and handover. Use a small working milestone to evaluate delivery before committing to a larger scope.",
    ragHeading: "How to decide",
    ragAnswer: `${COMPANY_LOCATION_COPY} We agree on working hours and review dates, and you can take technical questions directly to the engineers building your software.`,
    cardsTitle: "Questions for the proposal",
    featureCards: [
      { title: "Working hours", body: "Confirm when a decision-maker and an engineer will both be available for reviews and urgent questions." },
      { title: "A first milestone", body: "Ask the team to demonstrate a small working change in a shared environment and explain how to run it." },
    ],
    faqs: [
      {
        question: "What should we check before working across time zones?",
        answer: "Agree on overlap hours, a contact for technical questions, and a written review schedule."
      }
    ],
    breadcrumbName: "Evaluating a remote development team",
    articleBody: `${COMPANY_LOCATION_COPY} Agree on working hours, the review process, and handover before starting a remote software project.`
  },
  {
    slug: "freelancers",
    path: "/vs/freelancers",
    badge: "Delivery guide",
    h1: "Hiring a freelancer or a software team",
    subhead: "An individual specialist may suit a clearly defined task. A build spanning design, integrations, and operations needs someone accountable for how those pieces work together.",
    metaTitle: "Hiring a freelancer or a software team | Weblaud",
    metaDescription: "An individual specialist may suit a clearly defined task. A build spanning design, integrations, and operations needs someone accountable for how those pieces work together.",
    ragHeading: "How to decide",
    ragAnswer: "Ask who covers each discipline and who can maintain the software when the original developer is unavailable.",
    cardsTitle: "Questions for the proposal",
    featureCards: [
      { title: "Coverage", body: "For each part of the build, identify who will implement, test and maintain it. Include availability after launch." },
      { title: "Integration work", body: "If several specialists are involved, agree who owns the release and resolves changes that cross their boundaries." },
    ],
    faqs: [
      {
        question: "How should we compare proposals?",
        answer: "List the same deliverables, review checkpoints, and maintenance needs for each proposal."
      }
    ],
    breadcrumbName: "Hiring a freelancer or a software team",
    articleBody: "An individual specialist may suit a clearly defined task. A build spanning design, integrations, and operations needs someone accountable for how those pieces work together. Ask who covers each discipline and who can maintain the software when the original developer is unavailable."
  },
  {
    slug: "no-code",
    path: "/vs/no-code",
    badge: "Delivery guide",
    h1: "Custom Software or No-Code?",
    subhead:
      "Choose a build approach based on your workflow, integration needs, costs, and who will maintain it.",
    metaTitle: "Custom Software vs. No-Code Platforms | Weblaud",
    metaDescription:
      "Compare no-code and custom software by workflow fit, subscriptions, data export, and ongoing maintenance. Find out when it makes sense to rebuild.",
    ragHeading: "How to decide",
    ragAnswer: "No-code can be a good fit for testing an idea or setting up a straightforward workflow. Consider custom software when you need permissions, integrations, or business rules that your current tools cannot support.",
    matrixTitle: "Custom Software vs. No-Code Comparison",
    matrixColumns: { weblaud: "Custom (Weblaud)", other: "No-Code / Low-Code" },
    matrixRows: [
      {
        feature: "Best For",
        weblaud: "Specific rules, integrations, and permissions",
        other: "Prototypes and workflows that fit the platform",
      },
      {
        feature: "Complex Business Logic",
        weblaud: "Implement custom rules within the agreed budget and scope",
        other: "Constrained by the platform's building blocks",
      },
      {
        feature: "Scale & Performance",
        weblaud: "Capacity depends on architecture, infrastructure and testing",
        other: "Check quotas and pricing at expected usage",
      },
      {
        feature: "Ownership & Portability",
        weblaud: "Agree code rights, data exports and hosting access",
        other: "Check export options and platform dependencies",
      },
      {
        feature: "Long-Run Cost",
        weblaud: "Build cost plus hosting, maintenance and future changes",
        other: "Platform subscription plus setup and maintenance",
      },
    ],
    faqs: [
      {
        question: "Should I start with no-code or go straight to custom software?",
        answer:
          "If you’re validating an idea or need a simple internal tool, try the tools you already have. If they cannot handle the workflow or meet your access requirements, scope the smallest custom version that would.",
      },
      {
        question: "Can Weblaud migrate my product off a no-code platform?",
        answer:
          "Yes, depending on the platform and your data access. We review what can be exported, which workflows need to be rebuilt, and which services the new version will still depend on.",
      },
      {
        question: "Is custom software always better than no-code?",
        answer:
          "Compare the cost of running each option at your likely usage, the workflows it supports and how easily your team can maintain or change it.",
      },
    ],
    breadcrumbName: "Custom Software vs No-Code",
    articleBody: "Compare no-code and custom software based on the workflow, integration needs, recurring costs, and how the team will manage data and changes. Weblaud can scope a fixed-fee custom build or migration with documented handover terms.",
  },
];
