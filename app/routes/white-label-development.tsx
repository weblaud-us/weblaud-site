import { useEffect, useRef } from "react";
import { data, Link, useActionData, useFetcher, useLocation } from "react-router";
import {
  ArrowDown, ArrowRight, ArrowUpRight, AudioLines, Building2, CheckCircle2,
  ChevronDown, Code2, PanelsTopLeft, Sparkles, Workflow,
} from "lucide-react";
import { z } from "zod";
import type { Route } from "./+types/white-label-development";
import { Turnstile, TurnstileStatus, useTurnstile } from "~/components/ui/turnstile";
import { productPath } from "~/data/product-links";
import { track } from "~/lib/analytics";
import { ApiError } from "~/lib/api.server";
import { BOOKING_URL, COMPANY, DISCOVERY_CALL, WHITE_LABEL_PATH } from "~/lib/constants";
import { isContactBot, submitContact } from "~/lib/contact-submission.server";

const NAME_LIMIT = 100;
const EMAIL_LIMIT = 254;
const AGENCY_LIMIT = 120;
const BRIEF_LIMIT = 4500;
const BRIEF_ID = "project-brief";
const BRIEF_HASH = `#${BRIEF_ID}`;
const NO_STORE = { "Cache-Control": "no-store" };

const briefSchema = z.object({
  firstName: z.string().trim().min(1, "Enter your first name.").max(NAME_LIMIT),
  lastName: z.string().trim().min(1, "Enter your last name.").max(NAME_LIMIT),
  email: z.string().trim().max(EMAIL_LIMIT).pipe(z.email("Enter a valid work email.")),
  agency: z.string().trim().min(1, "Enter your agency name.").max(AGENCY_LIMIT),
  brief: z.string().trim().min(1, "Tell us what you’d like to build.").max(BRIEF_LIMIT),
});

type BriefResult = { ok: true } | {
  error: string;
  fieldErrors?: Partial<Record<keyof z.infer<typeof briefSchema>, string[]>>;
};

export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData();
  if (isContactBot(formData)) return data<BriefResult>({ ok: true }, { headers: NO_STORE });

  const result = briefSchema.safeParse({
    firstName: formData.get("firstName") ?? "",
    lastName: formData.get("lastName") ?? "",
    email: formData.get("email") ?? "",
    agency: formData.get("agency") ?? "",
    brief: formData.get("brief") ?? "",
  });

  if (!result.success) {
    return data<BriefResult>({
      error: "Check the highlighted fields and try again.",
      fieldErrors: z.flattenError(result.error).fieldErrors,
    }, { status: 400, headers: NO_STORE });
  }

  const { firstName, lastName, email, agency, brief } = result.data;
  try {
    await submitContact(request, formData, {
      firstName, lastName, email, inquiryType: "agency",
      message: `White-label inquiry\nAgency: ${agency}\n\n${brief}`,
    });
  } catch (error) {
    if (error instanceof ApiError && error.status < 500) {
      return data<BriefResult>({ error: error.message }, { status: error.status, headers: NO_STORE });
    }
    return data<BriefResult>({ error: "We couldn’t send your brief. Please try again." }, {
      status: 502, headers: NO_STORE,
    });
  }

  return data<BriefResult>({ ok: true }, { headers: NO_STORE });
}

export function headers({ actionHeaders }: Route.HeadersArgs) {
  return { "Cache-Control": actionHeaders.get("Cache-Control") ?? "public, max-age=300, s-maxage=3600" };
}

export function meta(): Route.MetaDescriptors {
  const title = "White-Label Software Development for Agencies | Weblaud";
  const description = "Deliver web apps, portals, and AI workflows under your agency’s brand. Start with a fixed-scope pilot while you lead the client relationship.";
  const url = `${COMPANY.url}${WHITE_LABEL_PATH}`;

  return [
    { title },
    { name: "description", content: description },
    { property: "og:type", content: "website" },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { property: "og:url", content: url },
    { property: "og:image", content: COMPANY.ogImage },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: title },
    { name: "twitter:description", content: description },
    { name: "twitter:image", content: COMPANY.ogImage },
    { tagName: "link", rel: "canonical", href: url },
    {
      "script:ld+json": {
        "@context": "https://schema.org",
        "@type": "Service",
        name: "White-label software development for agencies",
        description,
        url,
        provider: { "@id": `${COMPANY.url}/#organization` },
      },
    },
  ];
}

const capabilities = [
  { icon: PanelsTopLeft, title: "Web apps and portals", body: "Give clients a branded place to book, onboard, see their data, or manage day-to-day work." },
  { icon: Workflow, title: "CRM and API integrations", body: "Connect the tools your clients already use, from lead capture and CRMs to billing and reporting." },
  { icon: Sparkles, title: "AI and workflow automation", body: "Automate document intake, build assistants that answer from company knowledge, or connect a voice agent to scheduling." },
];

const steps = [
  { title: "Share the client request", body: "Tell us what the client wants and when they need it. We’ll discuss fit and what’s feasible before you commit to a proposal." },
  { title: "Agree on one paid pilot", body: "Pick one integration or workflow. Get a written scope, exclusions, partner price, timeline, and acceptance criteria you can use in your own proposal." },
  { title: "Review the work and take handover", body: "Review working software at agreed checkpoints. At handover, we provide the agreed code, documentation, and deployment details." },
];

const products = [
  { slug: "laudline", icon: AudioLines, name: "LaudLine", body: "An AI receptionist that answers on behalf of dental practices and books consultations directly into Cliniko." },
  { slug: "laudeai", icon: Workflow, name: "LaudeAI", body: "An automation platform that handles orders and customer messages, with human approval for sensitive actions in Telegram." },
];

const faqs = [
  { question: "Will Weblaud speak to our clients?", answer: "Your agency leads all client communication. We join a client conversation only when you invite us. Weblaud invoices your agency, and you set the price for your client." },
  { question: "Can we arrange an NDA before sharing client details?", answer: "Yes. Mention it in your initial brief and we can arrange an NDA before you share client names, files, or system access." },
  { question: "Who owns the code and handles support?", answer: "We agree in writing who owns the custom code, where the code and accounts will live, and what we’ll hand over. If you want ongoing support after launch, we can scope that separately." },
];

const FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary";
const PRIMARY_BUTTON = `inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-primary-solid px-5 font-barlow font-semibold text-white hover:bg-primary-solid-hover disabled:opacity-60 ${FOCUS}`;
const SECONDARY_BUTTON = `inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-white/15 bg-card-bg px-5 font-barlow font-semibold text-white hover:border-primary/55 ${FOCUS}`;
const SECTION = "mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8";
const HEADING = "font-barlow text-3xl font-bold tracking-tight text-white sm:text-4xl";

function BookingLink({ className }: { className: string }) {
  return (
    <a
      href={BOOKING_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Book a ${DISCOVERY_CALL.label} call (opens in a new tab)`}
      onClick={() => track("book_call_click", { location: WHITE_LABEL_PATH })}
      className={className}
    >
      Book a {DISCOVERY_CALL.label} call <ArrowUpRight size={16} aria-hidden="true" />
    </a>
  );
}

export default function WhiteLabelDevelopment() {
  return (
    <div className="bg-black pb-20 text-white sm:pb-28">
      <header className="relative isolate overflow-hidden border-b border-white/10 pt-32 pb-14 sm:pt-40 sm:pb-20 lg:pt-44 lg:pb-24">
        <div aria-hidden="true" className="pointer-events-none absolute -top-36 right-[6%] -z-10 size-[30rem] rounded-full bg-primary/14 blur-[135px]" />
        <div className={`${SECTION} grid items-center gap-10 lg:grid-cols-[1.5fr_1fr] lg:gap-12`}>
          <div>
            <h1 className="max-w-3xl font-barlow text-[clamp(2.65rem,6.2vw,5.25rem)] leading-[0.99] font-bold tracking-[-0.04em]">
              White-label software development <span className="text-primary">for agencies</span>
            </h1>
            <p className="mt-6 max-w-[36rem] text-base leading-relaxed text-gray-400 sm:text-lg">
              You lead the client relationship. We help you scope, build, and deliver custom apps, portals, and AI automation under your agency’s brand.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link to={BRIEF_HASH} className={PRIMARY_BUTTON}>
                Share a project brief <ArrowDown size={16} aria-hidden="true" />
              </Link>
              <BookingLink className={SECONDARY_BUTTON} />
            </div>
          </div>

          <div className="rounded-3xl border border-primary/25 bg-card-bg p-5 sm:p-7">
            <div className="flex items-start gap-4 border-b border-white/10 pb-5 sm:pb-6">
              <div className="grid size-11 shrink-0 place-items-center rounded-xl bg-primary/12 text-primary">
                <Building2 size={21} aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-barlow text-xl font-bold">Your agency leads</h2>
                <p className="mt-1 text-sm leading-relaxed text-gray-400">You own the client relationship, set your price, and present the work under your name.</p>
              </div>
            </div>
            <div className="flex items-start gap-4 pt-5 sm:pt-6">
              <div className="grid size-11 shrink-0 place-items-center rounded-xl bg-primary/12 text-primary">
                <Code2 size={21} aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-barlow text-xl font-bold">Weblaud delivers</h2>
                <p className="mt-1 text-sm leading-relaxed text-gray-400">We scope the build with you, share progress and demos, and handle the technical handover.</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <section aria-labelledby="agency-capabilities" className={`${SECTION} py-14 sm:py-20`}>
        <h2 id="agency-capabilities" className={HEADING}>What we can build for your clients</h2>
        <div className="mt-6 grid gap-4 sm:mt-8 md:grid-cols-3">
          {capabilities.map(({ icon: Icon, title, body }) => (
            <article key={title} className="rounded-2xl border border-white/10 bg-card-bg p-5 sm:p-6">
              <Icon size={23} className="text-primary" aria-hidden="true" />
              <h3 className="mt-4 font-barlow text-xl font-bold">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-gray-400 sm:text-base">{body}</p>
            </article>
          ))}
        </div>
      </section>

      <section aria-labelledby="agency-pilot" className="border-y border-white/10 bg-card-bg py-12 sm:py-16">
        <div className={`${SECTION} grid gap-8 md:grid-cols-[0.9fr_1.1fr] lg:gap-20`}>
          <div>
            <h2 id="agency-pilot" className={HEADING}>Start with one paid pilot</h2>
            <p className="mt-3 max-w-md leading-relaxed text-gray-400">
              Example pilot: connect one lead form to your CRM. We agree the field mapping and test that one submission creates exactly one lead in the right pipeline.
            </p>
          </div>
          <ol className="space-y-5 border-l border-primary/30 pl-5 sm:pl-7">
            {steps.map(({ title, body }) => (
              <li key={title} className="relative before:absolute before:top-2 before:-left-[25px] before:size-2 before:rounded-full before:bg-primary sm:before:-left-[33px]">
                <h3 className="font-barlow text-xl font-bold">{title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-gray-400 sm:text-base">{body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section aria-labelledby="agency-proof" className={`${SECTION} py-14 sm:py-20`}>
        <h2 id="agency-proof" className={HEADING}>Software we build and run</h2>
        <p className="mt-2 text-gray-400">Two Weblaud products with real integrations and workflows.</p>
        <div className="mt-6 grid gap-4 sm:mt-8 md:grid-cols-2">
          {products.map(({ slug, icon: Icon, name, body }) => (
            <article key={slug} className="flex gap-4 rounded-2xl border border-white/10 bg-card-bg p-5 sm:p-6">
              <div className="grid size-11 shrink-0 place-items-center rounded-xl bg-primary/12 text-primary">
                <Icon size={22} aria-hidden="true" />
              </div>
              <div>
                <h3 className="font-barlow text-2xl font-bold">{name}</h3>
                <p className="mt-1 text-sm leading-relaxed text-gray-400 sm:text-base">{body}</p>
                <Link to={productPath(slug)} className={`mt-2 inline-flex min-h-11 items-center gap-1.5 rounded-md font-barlow font-semibold text-primary hover:underline ${FOCUS}`}>
                  Explore {name} <ArrowRight size={15} aria-hidden="true" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section aria-labelledby="agency-faq" className={`${SECTION} pb-14 sm:pb-20`}>
        <div className="grid gap-5 border-t border-white/10 pt-10 md:grid-cols-[0.75fr_1.25fr] sm:pt-14">
          <h2 id="agency-faq" className={HEADING}>Agency FAQs</h2>
          <div className="divide-y divide-white/10">
            {faqs.map(({ question, answer }) => (
              <details key={question} className="group">
                <summary className={`flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 rounded-md py-3 font-barlow text-lg font-semibold [&::-webkit-details-marker]:hidden ${FOCUS}`}>
                  {question}
                  <ChevronDown size={17} aria-hidden="true" className="shrink-0 text-gray-400 group-open:rotate-180" />
                </summary>
                <p className="max-w-2xl pb-4 text-sm leading-relaxed text-gray-400 sm:text-base">{answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <AgencyBriefForm />
    </div>
  );
}

const fields = [
  { name: "firstName", label: "First name", autoComplete: "given-name", type: "text", maxLength: NAME_LIMIT },
  { name: "lastName", label: "Last name", autoComplete: "family-name", type: "text", maxLength: NAME_LIMIT },
  { name: "email", label: "Work email", autoComplete: "email", type: "email", maxLength: EMAIL_LIMIT },
  { name: "agency", label: "Agency name", autoComplete: "organization", type: "text", maxLength: AGENCY_LIMIT },
] as const;

const INPUT = `w-full rounded-xl border border-white/20 bg-black px-3 py-2.5 text-base text-white aria-invalid:border-red-500 ${FOCUS}`;

function AgencyBriefForm() {
  const fetcher = useFetcher<BriefResult>();
  const actionData = useActionData<BriefResult>();
  const response = fetcher.data ?? actionData;
  const sent = response && "ok" in response;
  const failure = response && "error" in response ? response : undefined;
  const busy = fetcher.state !== "idle";
  const captcha = useTurnstile();
  const { hash, key } = useLocation();
  const section = useRef<HTMLElement>(null);
  const renderedAt = useRef<HTMLInputElement>(null);
  const feedback = useRef<HTMLDivElement>(null);
  const handled = useRef<BriefResult>(undefined);

  useEffect(() => {
    if (renderedAt.current) renderedAt.current.value = String(Date.now());
  }, []);

  useEffect(() => {
    if (hash === BRIEF_HASH) section.current?.focus({ preventScroll: true });
  }, [hash, key]);

  useEffect(() => {
    if (busy || !fetcher.data || handled.current === fetcher.data) return;
    handled.current = fetcher.data;
    feedback.current?.focus();
    if ("ok" in fetcher.data) track("generate_lead", { form: "white_label" });
  }, [busy, fetcher.data]);

  const briefError = failure?.fieldErrors?.brief?.[0];

  return (
    <section ref={section} id={BRIEF_ID} tabIndex={-1} aria-labelledby="agency-brief-title" className={`${SECTION} scroll-mt-28`}>
      <div className="grid gap-7 rounded-3xl border border-primary/25 bg-card-bg p-5 sm:p-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-10 lg:p-10">
        <div>
          <h2 id="agency-brief-title" className={HEADING}>Share a project brief</h2>
          <p className="mt-3 max-w-md leading-relaxed text-gray-400">
            Tell us what you’re scoping. We’ll follow up to discuss fit and the next step for your agency.
          </p>
          <BookingLink className={`mt-4 inline-flex min-h-11 items-center gap-1.5 rounded-md font-barlow font-semibold text-primary hover:underline ${FOCUS}`} />
        </div>

        {sent ? (
          <div ref={feedback} tabIndex={-1} className="rounded-2xl border border-primary/25 bg-primary/8 p-5">
            <CheckCircle2 size={24} className="text-primary" aria-hidden="true" />
            <p className="mt-2 font-barlow text-xl font-bold">We received your brief.</p>
            <p className="mt-1 text-sm leading-relaxed text-gray-400">We’ll reply to your work email about the scope and next steps.</p>
          </div>
        ) : (
          <fetcher.Form method="post" aria-busy={busy} className="min-w-0 space-y-4" onSubmit={(event) => {
            if (!captcha.ready || busy) event.preventDefault();
          }}>
            <input ref={renderedAt} type="hidden" name="renderedAt" />
            <input type="hidden" name="captchaToken" value={captcha.token ?? ""} />
            <div hidden aria-hidden="true">
              <input type="text" name="website" tabIndex={-1} autoComplete="off" />
            </div>
            {failure && (
              <div ref={feedback} tabIndex={-1} className="rounded-xl border border-red-500/65 px-3 py-2 text-sm text-white">
                {failure.error}
              </div>
            )}
            <div className="grid gap-4 sm:grid-cols-2">
              {fields.map(({ name, label, ...props }) => {
                const id = `agency-brief-${name}`;
                const error = failure?.fieldErrors?.[name]?.[0];
                return (
                  <div key={name} className="space-y-1.5">
                    <label htmlFor={id} className="block text-sm font-medium">{label}</label>
                    <input {...props} id={id} name={name} required className={INPUT} aria-invalid={!!error} aria-describedby={error ? `${id}-error` : undefined} />
                    {name === "email" && <p className="text-sm text-gray-400">We’ll use this address to acknowledge the brief and reply about your project.</p>}
                    {error && <p id={`${id}-error`} className="text-sm text-white">{error}</p>}
                  </div>
                );
              })}
            </div>
            <div className="space-y-1.5">
              <label htmlFor="agency-brief-message" className="block text-sm font-medium">What are you looking to build?</label>
              <p id="agency-brief-hint" className="text-sm leading-relaxed text-gray-400">
                Describe the goal and timing. Keep client names and confidential details out of the initial brief.
              </p>
              <textarea
                id="agency-brief-message"
                name="brief"
                required
                rows={4}
                maxLength={BRIEF_LIMIT}
                aria-invalid={!!briefError}
                aria-describedby={briefError ? "agency-brief-hint agency-brief-error" : "agency-brief-hint"}
                className={`${INPUT} min-h-28 resize-y`}
              />
              {briefError && <p id="agency-brief-error" className="text-sm text-white">{briefError}</p>}
            </div>
            <Turnstile siteKey={captcha.siteKey} onToken={captcha.onToken} onError={captcha.onError} resetKey={fetcher.data} action="contact" />
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <button type="submit" className={PRIMARY_BUTTON} disabled={busy || !captcha.ready}>
                {busy ? "Sending brief…" : "Send project brief"}
                <ArrowRight size={16} aria-hidden="true" />
              </button>
              <Link to="/privacy-policy" className={`inline-flex min-h-11 items-center rounded-md text-sm text-gray-400 underline underline-offset-4 ${FOCUS}`}>
                Privacy policy
              </Link>
            </div>
            <TurnstileStatus {...captcha} />
          </fetcher.Form>
        )}
      </div>
    </section>
  );
}
