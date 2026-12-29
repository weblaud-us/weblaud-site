import { TIMELINE } from "~/lib/constants";
import type { LandingPageConfig } from "~/lib/types";
import { digitalPartnerPage } from "./digital-partner";
import { AI_WORKFLOW_AUTOMATION_PATH, AI_VOICE_RECEPTIONISTS_PATH, CYBERSECURITY_PATH, CYBERSECURITY_QUOTE_PATH } from "./links";

const securityQuote = { label: "Request a security quote", to: CYBERSECURITY_QUOTE_PATH };

export const solutionPages: LandingPageConfig[] = [
  digitalPartnerPage,
  {
    slug: "ai-workflow-automation",
    path: AI_WORKFLOW_AUTOMATION_PATH,
    articleType: "Article",
    updatedAt: "2026-12-12",
    badge: "Document intake, routing, and approvals",
    h1: "AI Workflow Automation Services",
    subhead:
      "Cut repeat data entry and manual follow-ups. We build workflows that read forms and documents, route work, and update the systems your team already uses.",
    metaTitle: "AI Workflow Automation Services | Weblaud",
    metaDescription:
      "Cut repeat data entry and manual follow-ups. Automate document intake, routing, and system updates, with human review for the exceptions you choose.",
    ragHeading: "Start with one workflow your team repeats",
    ragAnswer:
      "Take invoice intake. An invoice arrives by email, the workflow pulls out the supplier and amount, and a staff member checks any mismatch before an accounting record is created. We agree on the steps, a fixed fee, and how to tell if the first release helped.",
    cardsTitle: "What we build into the workflow",
    featureCards: [
      {
        title: "Collect requests where they arrive",
        body: "Start with a shared inbox, a form, or a document upload. Decide which fields the workflow needs and what to do when information is missing.",
      },
      {
        title: "Update the right system",
        body: "Send approved information to a CRM, accounting tool, or internal app. We check which records the integration can read or change.",
      },
      {
        title: "Route exceptions to a person",
        body: "Agree on when a person needs to approve an action. Give them the original request, the fields the workflow found, and the reason it paused.",
      },
      {
        title: "See how much work changes",
        body: "Record how many requests come in and how long staff spend on them. After launch, track what still needs review and how much time that takes.",
      },
    ],
    ctaLink: { label: "Discuss your workflow", to: "/contact" },
    secondaryCtaLink: { label: "See project pricing", to: "/software-development-cost" },
    faqs: [
      {
        question: "Does every workflow need AI?",
        answer:
          "Rules and integrations can handle predictable tasks, such as moving fields from a form. AI can help with varied emails and documents. We choose the approach after looking at your real inputs.",
      },
      {
        question: "Can you connect to our existing tools?",
        answer:
          "We check what access your tools provide and which records need to change. That tells us what we can automate and which approvals or integration work belong in the quote.",
      },
      {
        question: "What happens if a step fails?",
        answer:
          "We agree on which steps can retry and when a person should take over. We use sample inputs to test failures, missing fields, and duplicate requests before launch.",
      },
      {
        question: "Can I see an automation you run?",
        answer:
          "LaudeAI is a Weblaud product. It can take orders on Messenger, and discounts and refunds wait for the owner’s approval on Telegram.",
      },
    ],
    breadcrumbName: "AI Workflow Automation",
    articleBody:
      "Weblaud builds AI workflow automation for document intake, routing, and system updates. A first release defines what it can do automatically, which exceptions go to a person, and how to measure staff time before and after launch.",
  },
  {
    slug: "ai-voice-receptionists",
    path: AI_VOICE_RECEPTIONISTS_PATH,
    articleType: "Article",
    updatedAt: "2026-12-12",
    badge: "After-hours and overflow call handling",
    h1: "Custom AI Receptionists for Business",
    subhead:
      "Cover calls when your team is busy or closed. A custom AI receptionist can answer routine questions, book eligible appointments, and pass the details to your team.",
    metaTitle: "Custom AI Receptionists for Business | Weblaud",
    metaDescription:
      "Cover after-hours and overflow calls. Set up a custom AI receptionist to answer routine questions, book eligible appointments, and hand off to staff.",
    ragHeading: "Start with the calls going to voicemail",
    ragAnswer:
      "Tell us when calls go unanswered and what callers usually need. We agree on when your line forwards, which calls the receptionist can handle, and when staff should take over. You get the first-release scope and fixed fee in writing.",
    cardsTitle: "What we scope for your phone line",
    featureCards: [
      {
        title: "Cover the hours you choose",
        body: "Decide when your phone line should forward calls, such as after hours or when the front desk is already on another call.",
      },
      {
        title: "Book within your rules",
        body: "Define which appointments callers can book, how to confirm availability, and which supported calendar or CRM should receive the details.",
      },
      {
        title: "Give callers a human fallback",
        body: "Agree when to transfer a call, collect a message, or send a summary to staff. Test what happens when an integration or transfer is unavailable.",
      },
      {
        title: "Review calls and running costs",
        body: "Test real call scenarios before launch. Agree what to monitor and what to budget separately for phone service, voice usage, and support.",
      },
    ],
    ctaLink: { label: "Discuss your call flow", to: "/contact" },
    secondaryCtaLink: { label: "See project pricing", to: "/software-development-cost" },
    faqs: [
      {
        question: "Can we keep our existing phone number?",
        answer:
          "That depends on your provider and forwarding options. We check how your number is configured and agree what changes, if any, are needed before quoting.",
      },
      {
        question: "What if a caller asks for a person?",
        answer:
          "We follow the handoff rules you set. A call can transfer to staff when they are available, or the receptionist can take a message and send it to the right person.",
      },
      {
        question: "What happens to caller information?",
        answer:
          "We agree what details the receptionist needs, where they go, and how long they’re kept. We review the phone and voice providers’ settings before launch.",
      },
      {
        question: "Can I hear or see a receptionist you’ve built?",
        answer:
          "LaudLine is an AI receptionist Weblaud builds and operates for dental practices. It answers calls the front desk misses and books consultations into Cliniko.",
      },
    ],
    breadcrumbName: "AI Receptionists for Business",
    articleBody:
      "Weblaud builds custom AI receptionists for after-hours and overflow calls. Each project defines call forwarding, eligible bookings, human handoffs, caller information, and the running costs for the agreed call flow.",
  },
  {
    slug: "cybersecurity",
    path: CYBERSECURITY_PATH,
    articleType: "Article",
    updatedAt: "2026-12-27",
    badge: "Cybersecurity services",
    h1: "Protect your applications, APIs and cloud infrastructure.",
    subhead:
      "Find out which security risks matter most and get help fixing them. Start with a one-time review or choose monthly support as your systems change.",
    metaTitle: "Cybersecurity Services for Web Apps, APIs & Cloud | Weblaud",
    metaDescription:
      "Get a one-time security review for your web apps, APIs and cloud infrastructure, with prioritized fixes and optional monthly patch support and reporting.",
    ctaLink: securityQuote,
    secondaryCtaLink: { label: "Compare options", to: `${CYBERSECURITY_PATH}#service-options` },
    ragHeading: "How a security review works",
    ragAnswer:
      "First, we agree in writing on the systems you authorize us to review and when we can work. We check those systems and give you a report that ranks risks by their impact on your business. You decide which fixes to approve. We make the agreed changes and verify the results.",
    cardsTitle: "What we can review and maintain",
    featureCards: [
      {
        title: "Websites and applications",
        body: "Check sign-in, account recovery and permissions. For example, we can review whether a former employee still has access to customer records.",
      },
      {
        title: "API security",
        body: "Review how your API identifies callers, which records each account can access and whether responses include more customer data than the app needs.",
      },
      {
        title: "Cloud infrastructure",
        body: "Review who can change your cloud settings, which files are publicly accessible and how your team backs up and restores important data.",
      },
      {
        title: "Ongoing security support",
        body: "Schedule regular checks, get help applying patches and track open issues. A monthly report shows what changed, what we verified and what still needs attention.",
      },
    ],
    serviceOptions: {
      heading: "Choose the support you need",
      items: [
        {
          title: "One-time security review",
          body: "A good starting point before a launch or after a major change. We quote a fixed fee for the agreed review, report, fixes and follow-up checks.",
        },
        {
          title: "Monthly security support",
          body: "For teams that want regular help as they release updates. We quote a separate monthly fee based on the systems covered, review schedule and patching responsibilities.",
        },
      ],
    },
    faqs: [
      {
        question: "What will we receive after a review?",
        answer:
          "You get a written report with the systems we reviewed, findings ranked by priority, the potential impact and a recommended fix for each issue. We document which agreed fixes we verified and which items remain open.",
      },
      {
        question: "Can you review an application another team built?",
        answer:
          "Yes. We can work with your current developers or maintainers. We agree on the access we need and who will make and approve changes before work starts.",
      },
      {
        question: "Whose permission do you need?",
        answer:
          "We need written authorization from the owner or an authorized representative for each system in scope. We agree on the environments, timing and permitted activities, including any restrictions from third-party providers.",
      },
      {
        question: "How do you handle confidential information?",
        answer:
          "For a quote, describe the type of system and what you want reviewed. Keep passwords, access keys and customer data out of the form. Before work begins, we agree on access, who can receive the report and how long to keep review materials.",
      },
      {
        question: "How much does a security review cost?",
        answer:
          "The fee depends on the applications, APIs and cloud environments involved and the fixes you want included. We send a written scope and fixed quote before work starts. Monthly support is optional and priced separately.",
      },
      {
        question: "Does monthly support include emergency response?",
        answer:
          "Monthly support covers scheduled reviews, patch assistance, follow-up checks and reporting. It excludes round-the-clock monitoring and emergency incident response.",
      },
    ],
    discussion: {
      heading: "What do you want",
      highlight: "to protect?",
      description: "Talk to an engineer about the systems you use, your biggest concern and whether a one-time review or monthly support fits your team.",
      alternative: securityQuote,
    },
    breadcrumbName: "Cybersecurity",
    articleBody:
      "Weblaud reviews websites, applications, APIs and cloud infrastructure with written authorization. Clients receive prioritized findings, agreed fixes and verification for a fixed fee. Optional monthly support covers recurring reviews, patch assistance and reporting.",
  },
  {
    slug: "saas-mvp",
    path: "/solutions/saas-mvp",
    articleType: "Article",
    updatedAt: "2026-12-12",
    badge: "For SaaS founders",
    h1: "SaaS MVP Development",
    subhead:
      "Get the first version of your product into customers’ hands. Start with the job they need to do, then add the accounts, permissions, and billing it requires.",
    metaTitle: "SaaS MVP Development | Weblaud",
    metaDescription:
      "Launch a SaaS MVP with the accounts, billing, and core features your first customers need. Get a fixed price and own the code after handover.",
    ragHeading: "A first release you can keep building on",
    ragAnswer:
      "We agree on one complete user journey, the data it needs, and what your customers can test at launch. Before work begins, you get the deliverables, exclusions, and fixed fee in writing.",
    cardsTitle: "What your first release can include",
    featureCards: [
      {
        title: "A complete customer workflow",
        body: "Review the path from signing up to finishing the job your product helps customers do.",
      },
      {
        title: "Accounts, roles, and billing",
        body: "Give users the right access and charge for the product if subscriptions are part of the first release.",
      },
      {
        title: "A reviewable release",
        body: "Test working software at agreed milestones. Check the core workflows against the acceptance criteria before launch.",
      },
      {
        title: "A handover your next team can use",
        body: "Receive the custom source code and the agreed setup and deployment instructions.",
      },
    ],
    ctaLink: { label: "Estimate your MVP cost", to: "/calculator" },
    faqs: [
      {
        question: "What should go into the first release?",
        answer:
          "Pick the smallest workflow customers can use from start to finish. Include the accounts, integrations, and billing it needs. Put everything else on the list for a later release.",
      },
      {
        question: "How much does it cost to build a SaaS MVP?",
        answer: "Your quote depends on the workflows, integrations, and user roles your first release needs. We agree on your scope and fixed fee before work starts.",
      },
      {
        question: "Who owns the code?",
        answer:
          "You own the custom code we build for you. We list third-party licenses and deployment access in your agreement.",
      },
    ],
    breadcrumbName: "SaaS MVP Development",
    articleBody:
      "Weblaud builds SaaS MVPs around a complete customer workflow. The written scope covers features, fees, release milestones, and handover.",
  },
  {
    slug: "operations-software",
    path: "/solutions/operations-software",
    articleType: "Article",
    updatedAt: "2026-12-12",
    badge: "For operations teams",
    h1: "Custom Operations Software and Portals",
    subhead:
      "Give your team one place to track approvals, orders, and reports. Connect the tools you already use and cut the work of keeping them in sync.",
    metaTitle: "Custom Operations Software & Portals | Weblaud",
    metaDescription:
      "Replace scattered spreadsheets with one place for approvals, reporting, and day-to-day work. Connect the systems you already use.",
    ragHeading: "Start with the work that gets stuck",
    ragAnswer:
      "Show us where staff copy a record, chase an approval, or rebuild a report. We map who does what, which data comes from each system, and which part to fix first.",
    cardsTitle: "What we can build into your portal",
    featureCards: [
      {
        title: "Records in one place",
        body: "Give staff one view of requests, orders, or invoices and sync the fields they need from existing tools.",
      },
      {
        title: "Approvals and access",
        body: "Set who can view a record, approve a request, or change a field. Keep a record of key decisions.",
      },
      {
        title: "Fewer manual handoffs",
        body: "Route new requests, send reminders, and flag exceptions for someone to review.",
      },
      {
        title: "Reporting from the work itself",
        body: "Build reports from the records your team already updates and use the same definitions across teams.",
      },
    ],
    ctaLink: { label: "Estimate your portal cost", to: "/calculator" },
    faqs: [
      {
        question: "When is a custom portal worth considering?",
        answer:
          "Start by checking whether your existing tools can handle the workflow. A portal can make sense when people still reconcile data by hand or need approvals and access rules that your tools cannot cover.",
      },
      {
        question: "Can you bring over our existing data?",
        answer:
          "We review the data sources, export options, and cleanup needed before we price the migration. We agree what moves and how to check it after import.",
      },
      {
        question: "How long does an operations build take?",
        answer: `We scope projects for ${TIMELINE.range}, depending on the workflows, integrations, and migration. We agree on your dates before work begins.`,
      },
    ],
    breadcrumbName: "Operations Software",
    articleBody:
      "Weblaud builds custom operations portals for approvals, reporting, and daily work. Projects can include role-based access, activity history, and integrations with existing systems.",
  },
  {
    slug: "mobile-apps",
    path: "/solutions/mobile-apps",
    articleType: "Article",
    badge: "For product and field teams",
    h1: "Cross-Platform Mobile App Development",
    subhead:
      "Give customers or field staff an app they can use on iOS and Android. Build it from one Flutter codebase and connect it to the systems they rely on.",
    metaTitle: "Cross-Platform Mobile App Development | Weblaud",
    metaDescription:
      "Build an iOS and Android app from one Flutter codebase. Scope the app, backend, and store submission with the engineers who will build it.",
    ragHeading: "Scope the whole mobile workflow",
    ragAnswer:
      "Start with what someone needs to do on a device. We agree on the screens, data, sign-in, and offline behavior that workflow needs. We also set out device testing and app-store submission in the scope.",
    cardsTitle: "What your mobile build can include",
    featureCards: [
      {
        title: "One codebase for iOS and Android",
        body: "Share app code across both platforms and test the features that behave differently by device.",
      },
      {
        title: "A backend and APIs",
        body: "Connect the app to your systems or scope a backend for accounts, records, payments, and notifications.",
      },
      {
        title: "Offline work where it matters",
        body: "Agree what users can finish without a connection and how records sync when they reconnect.",
      },
      {
        title: "Release and handover",
        body: "Plan device testing, store submission, and the code and instructions your team receives.",
      },
    ],
    ctaLink: { label: "Estimate your app cost", to: "/calculator" },
    faqs: [
      {
        question: "Can the app use our existing backend?",
        answer:
          "Yes, where your APIs support the workflow. We review access, data, and any missing endpoints before agreeing on the build.",
      },
      {
        question: "How much does a mobile app cost?",
        answer: "Your quote depends on the features, integrations, offline requirements, and whether you need a backend. We agree on the fixed fee for that scope before work starts.",
      },
      {
        question: "Who handles app-store submission?",
        answer:
          "We can prepare and submit builds through your store accounts if it’s in scope. Apple and Google make the approval decisions.",
      },
    ],
    breadcrumbName: "Mobile App Development",
    articleBody:
      "Weblaud develops cross-platform Flutter apps for iOS and Android. The scope can include backend APIs, offline workflows, device testing, and app-store submission.",
  },
  {
    slug: "ai-integration",
    path: "/solutions/ai-integration",
    articleType: "Article",
    badge: "Company knowledge and AI search",
    h1: "RAG Development and AI Integration",
    subhead:
      "Help staff and customers find answers in your approved documents. Add a knowledge assistant that shows its sources and flags questions it can’t answer from them.",
    metaTitle: "RAG Development & AI Integration | Weblaud",
    metaDescription:
      "Build an AI assistant that answers questions from your approved documents. Add cited answers, AI search, or support chat to the tools your team uses.",
    ragHeading: "How the assistant finds an answer",
    ragAnswer:
      "Retrieval-augmented generation (RAG) searches selected sources and gives the model relevant passages to work from. We agree who can access each source and test what happens when the source is missing, outdated, or unclear.",
    cardsTitle: "How we scope the assistant",
    featureCards: [
      {
        title: "Approved sources",
        body: "Choose which policies, product documents, or databases the assistant can search and who can read the results.",
      },
      {
        title: "Answers people can check",
        body: "Show the source alongside an answer, so a reader can verify it before acting.",
      },
      {
        title: "A route for unresolved questions",
        body: "Agree when the assistant should ask a follow-up question, point to a human, or say it lacks a source.",
      },
      {
        title: "Testing and operating costs",
        body: "Test common and difficult questions before launch. Include model usage, update frequency, and monitoring in the scope.",
      },
    ],
    ctaLink: { label: "Estimate your AI project", to: "/calculator" },
    faqs: [
      {
        question: "Will the assistant get every answer right?",
        answer:
          "Model responses can be wrong. We test with representative questions, include source links, and agree when the assistant should ask for human help.",
      },
      {
        question: "Does the model need to be trained on our documents?",
        answer:
          "RAG retrieves relevant material to answer each question. We agree on document access, retention, and model provider settings before connecting your data.",
      },
      {
        question: "Can we add this to a tool we already use?",
        answer:
          "We can add a knowledge assistant to an existing product, portal, or internal tool once we’ve checked its data access and integration options.",
      },
    ],
    breadcrumbName: "RAG Development and AI Integration",
    articleBody:
      "Weblaud builds AI knowledge assistants that retrieve relevant passages from approved sources and show references people can check. Projects can include evaluation, permissions, and human review.",
  },
  {
    slug: "realtime-infrastructure",
    path: "/solutions/realtime-infrastructure",
    articleType: "Article",
    badge: "Live updates and messaging",
    h1: "Real-Time Software Development",
    subhead:
      "Give users live dashboards, in-app chat, or streaming updates. Agree on the response times and traffic the system needs to handle before we build.",
    metaTitle: "Real-Time Software Development | Weblaud",
    metaDescription:
      "Build live dashboards, in-app chat, and streaming updates with WebSockets and Redis. Agree on performance requirements and scope before development.",
    ragHeading: "Design around your traffic",
    ragAnswer:
      "Tell us how many users connect at busy times, which events they need to see, and how long they can wait. We use those requirements to choose the architecture and agree on what to test before rollout.",
    cardsTitle: "What goes into a live system",
    featureCards: [
      {
        title: "Updates as events happen",
        body: "Send changes to dashboards, messages, and notifications without asking users to refresh.",
      },
      {
        title: "Support for busy periods",
        body: "Plan how to distribute updates across servers and estimate costs at the traffic levels you expect.",
      },
      {
        title: "Recovery after a dropped connection",
        body: "Define how clients reconnect, catch up on missed events, and handle duplicates.",
      },
      {
        title: "A rollout you can monitor",
        body: "Agree on what to monitor, how to roll back if needed, and what the team takes over after launch.",
      },
    ],
    ctaLink: { label: "Estimate your project", to: "/calculator" },
    faqs: [
      {
        question: "Can you add live updates to an existing app?",
        answer:
          "Yes, if we can connect to the events the app needs to publish. We review your current infrastructure and decide where to add the connection and update logic.",
      },
      {
        question: "How do you know how much traffic it can handle?",
        answer:
          "Capacity depends on simultaneous users, event size and frequency, and the hosting setup. We agree on targets and can include a load test against those targets in the scope.",
      },
      {
        question: "What technologies do you use?",
        answer:
          "We use tools such as WebSockets and Redis for live updates. The choice depends on how users connect, how events are delivered, and what your team runs today.",
      },
    ],
    breadcrumbName: "Real-Time Software Development",
    articleBody:
      "Weblaud builds live dashboards, chat, and streaming updates. Scoping covers expected traffic, reconnection, deployment, and performance testing as needed.",
  },
];
