import {
  FiPhone,
  FiSend,
  FiAlertCircle,
  FiUser,
  FiMessageSquare,
  FiMail,
  FiCheckCircle,
  FiCalendar,
} from "react-icons/fi";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { useFetcher, useRouteLoaderData } from "react-router";
import { ContactInfo } from "../ui/contact-info";
import { BookMeeting } from "../ui/book-meeting";
import { CountryCodeSelect } from "../ui/country-code-select";
import { Turnstile, TurnstileStatus, useTurnstile } from "../ui/turnstile";
import type { loader as rootLoader } from "~/root";
import {
  BUDGET_OPTIONS,
  HEARD_ABOUT_OPTIONS,
  PERSON_NAME_PATTERN,
  TIMELINE_OPTIONS,
} from "~/lib/leads";
import { track } from "~/lib/analytics";
import { COMPANY } from "~/lib/constants";
import { DIGITAL_PARTNER_CONTACT_PATH, DIGITAL_PARTNER_SERVICE } from "~/data/landing/links";
import { LazyBookingModal as BookingModal } from "../ui/lazy-booking-modal";

type FormData = {
  firstName: string;
  lastName: string;
  email: string;
  countryCode: string;
  phoneNumber: string;
  message: string;
  /** Optional "How did you hear about us?" — see HEARD_ABOUT_OPTIONS. */
  heardAbout: string;
  /** Optional qualifiers — see BUDGET_OPTIONS / TIMELINE_OPTIONS. */
  budget: string;
  timeline: string;
  currentTools?: string;
  recurringNeeds?: string;
  monthlyBudget?: string;
  /** Honeypot — hidden from humans, irresistible to bots. */
  website: string;
};

const partnershipFields = [
  { name: "currentTools", label: "Current tools", hint: "Website or booking software", maxLength: 200 },
  { name: "recurringNeeds", label: "What needs regular attention?", hint: "Daily missed call review", maxLength: 400 },
  { name: "monthlyBudget", label: "Monthly budget", hint: "Amount and currency", maxLength: 60 },
] as const;

const ContactFormAndInfo = ({ isSecurityQuote, isPartnership }: { isSecurityQuote: boolean; isPartnership: boolean }) => {
  const rootData = useRouteLoaderData<typeof rootLoader>("root");
  const initialMessage = isSecurityQuote ? "I’d like a quote for cybersecurity services." : "";

  const fetcher = useFetcher<{ ok?: boolean; error?: string }>();
  const isSending = fetcher.state !== "idle";
  const captcha = useTurnstile();
  // After a successful send the form is swapped for a "what happens next"
  // panel — the visitor is warmest right now, so offer the call here.
  const [sent, setSent] = useState(false);
  const [isBookingOpen, setIsBookingOpen] = useState(false);

  // Time-trap: bots submit near-instantly; the action drops submissions that
  // come in faster than a human could plausibly fill the form.
  const mountedAt = useRef(Date.now());
  // The success effect below runs after reset(), so remember the answer here.
  const submittedHeardAbout = useRef("");
  const submittedPartnership = useRef(false);
  // Leave room for the two optional notes and their labels in the 5,000 character brief.
  const messageLimit = isPartnership ? 4300 : 5000;

  const {
    register,
    handleSubmit,
    formState: { errors, dirtyFields },
    getValues,
    reset,
    resetField,
    setValue,
    watch,
  } = useForm<FormData>({
    defaultValues: {
      countryCode: "+1",
      message: initialMessage,
    },
  });

  const currentCountryCode = watch("countryCode") || "+1";

  // A query-only navigation can reuse this form. Keep a visitor's draft intact.
  useEffect(() => {
    if (!dirtyFields.message && getValues("message") !== initialMessage) {
      resetField("message", { defaultValue: initialMessage });
    }
  }, [initialMessage, dirtyFields.message, getValues, resetField]);

  useEffect(() => {
    if (fetcher.state !== "idle" || !fetcher.data) return;

    if (fetcher.data.ok) {
      setSent(true);
      track("generate_lead", {
        form: "contact",
        heard_about: submittedHeardAbout.current || undefined,
        service: submittedPartnership.current ? DIGITAL_PARTNER_SERVICE : undefined,
      });
      reset();
    }
  }, [fetcher.state, fetcher.data, reset]);

  const onSubmit = (data: FormData) => {
    submittedHeardAbout.current = data.heardAbout ?? "";
    submittedPartnership.current = isPartnership;
    fetcher.submit(
      {
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        phone: data.phoneNumber ? `${data.countryCode} ${data.phoneNumber}` : "",
        message: data.message,
        heardAbout: data.heardAbout ?? "",
        ...(isPartnership
          ? {
              currentTools: data.currentTools ?? "",
              recurringNeeds: data.recurringNeeds ?? "",
              monthlyBudget: data.monthlyBudget ?? "",
            }
          : { budget: data.budget ?? "", timeline: data.timeline ?? "" }),
        website: data.website ?? "",
        renderedAt: String(mountedAt.current),
        captchaToken: captcha.token ?? "",
      },
      { method: "post", action: isPartnership ? DIGITAL_PARTNER_CONTACT_PATH : undefined },
    );
    // No second, browser-side email here anymore. A Web3Forms call used to
    // fire from this function with its access key shipped in the client
    // bundle — anyone could lift the key and mail the inbox directly,
    // bypassing every check. The backend already emails the admin for every
    // lead that passes its spam checks (DashboardNotifierService).
  };

  return (
    <section id="project-details" tabIndex={-1} aria-labelledby="project-details-title" className="relative scroll-mt-24 overflow-hidden bg-black px-4 pb-12 pt-4 sm:px-6 sm:pb-16 sm:pt-6 lg:px-8 lg:pb-20 xl:px-12">
      {/* Background ambient lighting */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-blue-600/10 rounded-full blur-[140px] pointer-events-none" />

      <div className="max-w-7xl mx-auto relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Left Form Card (7 cols) */}
          <div className="relative rounded-2xl border border-white/[0.08] bg-card-bg p-6 shadow-2xl transition-colors hover:border-primary/30 sm:rounded-3xl sm:p-8 md:p-10 lg:col-span-7">
            {/* Ambient accent top light */}
            <div className="absolute inset-0 overflow-hidden rounded-2xl sm:rounded-3xl pointer-events-none">
              <div className="absolute -top-16 -right-16 w-40 h-40 bg-primary/10 rounded-full blur-3xl pointer-events-none" />
            </div>

            <div className="mb-6 flex items-start gap-3.5 border-b border-white/[0.08] pb-5 sm:mb-7 sm:items-center sm:pb-6">
              <div className="w-11 h-11 bg-primary/15 border border-primary/30 rounded-xl flex items-center justify-center text-primary shrink-0 shadow-lg">
                <FiSend className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <h2 id="project-details-title" className="text-white font-barlow font-bold text-2xl sm:text-3xl tracking-tight">
                  {isPartnership ? "Discuss a digital partnership" : isSecurityQuote ? "Request a security quote" : "Tell us about your project"}
                </h2>
                <p className="mt-1.5 max-w-prose font-barlow text-sm leading-relaxed text-gray-400">
                  {isPartnership
                    ? "Tell us about your business and what you’d like us to manage. We’ll discuss the fit and quote any paid assessment before work starts."
                    : isSecurityQuote
                    ? "Tell us which website, app, API or cloud environment you want reviewed and whether you need a one-time review, monthly support or both."
                    : "What’s taking too much time, or what do you need to launch? Tell us what happens today and what you want to change. A few sentences are enough."}
                </p>
              </div>
            </div>

            {sent ? (
              <div
                role="status"
                className="rounded-2xl border border-emerald-500/30 bg-emerald-500/[0.06] p-5 sm:p-6 space-y-4"
              >
                <p className="flex items-center gap-2 text-white font-barlow font-semibold text-lg">
                  <FiCheckCircle className="w-5 h-5 text-emerald-400 shrink-0" aria-hidden="true" />
                  {isPartnership ? "We received your partnership inquiry." : isSecurityQuote ? "We received your security quote request." : "We received your project details."}
                </p>
                <p className="text-sm text-gray-300 font-barlow leading-relaxed">
                  We’ll review your message and reply by email with the next step.
                </p>
                <div className="flex flex-col sm:flex-row gap-3">
                  <button
                    type="button"
                    onClick={() => setIsBookingOpen(true)}
                    className="inline-flex items-center justify-center gap-2 h-[44px] px-5 rounded-[10px] text-sm font-semibold font-barlow text-white bg-primary-solid hover:bg-primary-solid-hover transition-colors cursor-pointer"
                  >
                    <FiCalendar className="w-4 h-4" aria-hidden="true" />
                    Book a call
                  </button>
                  <button
                    type="button"
                    onClick={() => setSent(false)}
                    className="inline-flex items-center justify-center h-[44px] px-5 rounded-[10px] text-sm font-semibold font-barlow text-gray-300 hover:text-white bg-white/[0.04] border border-white/[0.08] hover:border-white/20 transition-colors cursor-pointer"
                  >
                    Send another message
                  </button>
                </div>
              </div>
            ) : (
            <form
              onSubmit={handleSubmit(onSubmit)}
              noValidate
              className="space-y-4 sm:space-y-5"
            >
              {/* Honeypot: off-screen rather than display:none so bots still fill it. */}
              <div className="absolute left-[-9999px]" aria-hidden="true">
                <label htmlFor="website">Website</label>
                <input
                  id="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  {...register("website")}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-3.5 md:gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="contact-first-name" className="text-xs font-mono uppercase tracking-wider text-gray-400 font-medium">
                    First name <span className="text-primary" aria-hidden="true">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-3.5 flex items-center pointer-events-none z-10 text-gray-400">
                      <FiUser className="w-4 h-4" />
                    </div>
                    <input
                      id="contact-first-name"
                      type="text"
                      autoComplete="given-name"
                      aria-required="true"
                      aria-invalid={!!errors.firstName}
                      aria-describedby={errors.firstName ? "contact-first-name-error" : undefined}
                      {...register("firstName", {
                        required: "Enter your first name.",
                        maxLength: { value: 100, message: "First name is too long" },
                        pattern: {
                          value: PERSON_NAME_PATTERN,
                          message: "Please use letters only (apostrophes and hyphens are fine)",
                        },
                      })}
                      className={`w-full bg-black/60 border ${
                        errors.firstName ? "border-red-500/80 focus:border-red-500" : "border-white/[0.08] focus:border-primary/60"
                      } focus:bg-black/90 rounded-xl pl-10 pr-4 py-3 text-white font-barlow text-sm placeholder:text-gray-600 outline-none transition-all duration-200`}
                    />
                  </div>
                  {errors.firstName && (
                    <div className="flex items-center gap-1.5 mt-1">
                      <FiAlertCircle className="w-3 h-3 text-red-400 shrink-0" />
                        <p id="contact-first-name-error" className="text-red-400 text-xs font-barlow">
                        {errors.firstName.message}
                      </p>
                    </div>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="contact-last-name" className="text-xs font-mono uppercase tracking-wider text-gray-400 font-medium">
                    Last name <span className="text-primary" aria-hidden="true">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-3.5 flex items-center pointer-events-none z-10 text-gray-400">
                      <FiUser className="w-4 h-4" />
                    </div>
                    <input
                      id="contact-last-name"
                      type="text"
                      autoComplete="family-name"
                      aria-required="true"
                      aria-invalid={!!errors.lastName}
                      aria-describedby={errors.lastName ? "contact-last-name-error" : undefined}
                      {...register("lastName", {
                        required: "Enter your last name.",
                        maxLength: { value: 100, message: "Last name is too long" },
                        pattern: {
                          value: PERSON_NAME_PATTERN,
                          message: "Please use letters only (apostrophes and hyphens are fine)",
                        },
                      })}
                      className={`w-full bg-black/60 border ${
                        errors.lastName ? "border-red-500/80 focus:border-red-500" : "border-white/[0.08] focus:border-primary/60"
                      } focus:bg-black/90 rounded-xl pl-10 pr-4 py-3 text-white font-barlow text-sm placeholder:text-gray-600 outline-none transition-all duration-200`}
                    />
                  </div>
                  {errors.lastName && (
                    <div className="flex items-center gap-1.5 mt-1">
                      <FiAlertCircle className="w-3 h-3 text-red-400 shrink-0" />
                        <p id="contact-last-name-error" className="text-red-400 text-xs font-barlow">
                        {errors.lastName.message}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Email */}
              <div className="space-y-1.5">
                <label htmlFor="contact-email" className="text-xs font-mono uppercase tracking-wider text-gray-400 font-medium">
                  Work email <span className="text-primary" aria-hidden="true">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-3.5 flex items-center pointer-events-none z-10 text-gray-400">
                    <FiMail className="w-4 h-4" />
                  </div>
                  <input
                    id="contact-email"
                    type="email"
                    autoComplete="email"
                    aria-required="true"
                    aria-invalid={!!errors.email}
                    aria-describedby={errors.email ? "contact-email-error" : undefined}
                    {...register("email", {
                      required: "Enter a valid email address.",
                      pattern: {
                        value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                        message: "Enter a valid email address.",
                      },
                    })}
                    className={`w-full bg-black/60 border ${
                      errors.email ? "border-red-500/80 focus:border-red-500" : "border-white/[0.08] focus:border-primary/60"
                    } focus:bg-black/90 rounded-xl pl-10 pr-4 py-3 text-white font-barlow text-sm placeholder:text-gray-600 outline-none transition-all duration-200`}
                  />
                </div>
                {errors.email && (
                  <div className="flex items-center gap-1.5 mt-1">
                    <FiAlertCircle className="w-3 h-3 text-red-400 shrink-0" />
                      <p id="contact-email-error" className="text-red-400 text-xs font-barlow">
                      {errors.email.message}
                    </p>
                  </div>
                )}
              </div>

              {/* Phone with Country Code */}
              <div className="space-y-1.5">
                <label htmlFor="contact-phone" className="text-xs font-mono uppercase tracking-wider text-gray-400 font-medium">
                  Phone number{" "}
                  <span className="normal-case tracking-normal text-gray-400">(optional)</span>
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-[140px_1fr] gap-2.5">
                  <CountryCodeSelect
                    value={currentCountryCode}
                    onChange={(val) => setValue("countryCode", val)}
                  />

                  <div className="relative">
                    <input
                      id="contact-phone"
                      type="tel"
                      autoComplete="tel-national"
                      aria-invalid={!!errors.phoneNumber}
                      aria-describedby={errors.phoneNumber ? "contact-phone-error" : undefined}
                      {...register("phoneNumber", {
                        pattern: {
                          value: /^[0-9\s\-()]{7,20}$/,
                          message: "Please enter a valid phone number",
                        },
                      })}
                      className={`w-full bg-black/60 border ${
                        errors.phoneNumber ? "border-red-500/80 focus:border-red-500" : "border-white/[0.08] focus:border-primary/60"
                      } focus:bg-black/90 rounded-xl px-4 py-3 text-white font-barlow text-sm placeholder:text-gray-600 outline-none transition-all duration-200`}
                    />
                  </div>
                </div>
                {errors.phoneNumber && (
                  <div className="flex items-center gap-1.5 mt-1">
                    <FiAlertCircle className="w-3 h-3 text-red-400 shrink-0" />
                    <p id="contact-phone-error" className="text-red-400 text-xs font-barlow">
                      {errors.phoneNumber.message}
                    </p>
                  </div>
                )}
              </div>

              {/* Message */}
              <div className="space-y-1.5">
                <label htmlFor="contact-message" className="text-xs font-mono uppercase tracking-wider text-gray-400 font-medium">
                  {isPartnership ? "What business problem would you like to solve?" : isSecurityQuote ? "What would you like us to review?" : "What would you like to fix or build?"} <span className="text-primary" aria-hidden="true">*</span>
                </label>
                <p id="contact-message-example" className="mb-2 rounded-lg border-l-2 border-primary/30 bg-primary/[0.05] px-3 py-2 font-barlow text-xs leading-relaxed text-gray-400 sm:text-sm">
                  {isPartnership
                    ? "For example, “We lose track of requests that come in after closing.” Leave out patient information, customer records, passwords and other private details."
                    : isSecurityQuote
                    ? "A brief overview is enough. Please leave out passwords, API keys, other credentials and sensitive technical details."
                    : "For example, “We spend several hours a week copying order details from email into our CRM. We’d like staff to review exceptions in one place.”"}
                </p>
                <div className="relative">
                  <div className="absolute top-3.5 left-3.5 flex items-center pointer-events-none z-10 text-gray-400">
                    <FiMessageSquare className="w-4 h-4" />
                  </div>
                  <textarea
                    id="contact-message"
                    defaultValue={initialMessage}
                    aria-required="true"
                    aria-invalid={!!errors.message}
                    aria-describedby={errors.message ? "contact-message-example contact-message-error" : "contact-message-example"}
                    {...register("message", {
                      validate: (value) => value.trim().length >= 10 || "Describe what you need in at least 10 characters.",
                      maxLength: {
                        value: messageLimit,
                        message: `Use at most ${messageLimit.toLocaleString("en-US")} characters.`,
                      },
                    })}
                    rows={4}
                    className={`w-full bg-black/60 border ${
                      errors.message ? "border-red-500/80 focus:border-red-500" : "border-white/[0.08] focus:border-primary/60"
                    } focus:bg-black/90 rounded-xl pl-10 pr-4 py-3 text-white font-barlow text-sm placeholder:text-gray-600 outline-none transition-all duration-200 resize-y`}
                  />
                </div>
                {errors.message && (
                  <div className="flex items-center gap-1.5 mt-1">
                    <FiAlertCircle className="w-3 h-3 text-red-400 shrink-0" />
                    <p id="contact-message-error" className="text-red-400 text-xs font-barlow">
                      {errors.message.message}
                    </p>
                  </div>
                )}
              </div>

              {isPartnership ? (
                <div className="space-y-4">
                  {partnershipFields.map(({ name, label, hint, maxLength }) => (
                    <div key={name} className="space-y-1.5">
                      <label htmlFor={`contact-${name}`} className="block text-xs font-mono uppercase tracking-wider text-gray-400 font-medium">
                        {label} <span className="normal-case tracking-normal">(optional)</span>
                      </label>
                      <input
                        id={`contact-${name}`}
                        type="text"
                        maxLength={maxLength}
                        {...register(name)}
                        placeholder={hint}
                        className="w-full min-h-11 bg-black/60 border border-white/[0.08] focus:border-primary/60 focus:bg-black/90 rounded-xl px-4 py-3 text-white font-barlow text-sm placeholder:text-gray-400 focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2"
                      />
                    </div>
                  ))}
                </div>
              ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-3.5 md:gap-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="contact-budget"
                    className="text-xs font-mono uppercase tracking-wider text-gray-400 font-medium"
                  >
                    Budget range{" "}
                    <span className="normal-case tracking-normal text-gray-400">(optional)</span>
                  </label>
                  <select
                    id="contact-budget"
                    {...register("budget")}
                    defaultValue=""
                    className="w-full h-[46px] bg-black/60 border border-white/[0.08] focus:border-primary/60 focus:bg-black/90 rounded-xl px-3.5 text-white font-barlow text-sm outline-none transition-all duration-200 [&>option]:bg-[#0c0c0c]"
                  >
                    <option value="">Select a range…</option>
                    {BUDGET_OPTIONS.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label
                    htmlFor="contact-timeline"
                    className="text-xs font-mono uppercase tracking-wider text-gray-400 font-medium"
                  >
                    Target timeline{" "}
                    <span className="normal-case tracking-normal text-gray-400">(optional)</span>
                  </label>
                  <select
                    id="contact-timeline"
                    {...register("timeline")}
                    defaultValue=""
                    className="w-full h-[46px] bg-black/60 border border-white/[0.08] focus:border-primary/60 focus:bg-black/90 rounded-xl px-3.5 text-white font-barlow text-sm outline-none transition-all duration-200 [&>option]:bg-[#0c0c0c]"
                  >
                    <option value="">When do you need it?</option>
                    {TIMELINE_OPTIONS.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              )}

              {/* Optional — feeds the lead-source report in the admin dashboard. */}
              <div className="space-y-1.5">
                <label
                  htmlFor="heardAbout"
                  className="text-xs font-mono uppercase tracking-wider text-gray-400 font-medium"
                >
                  How did you hear about us?{" "}
                  <span className="normal-case tracking-normal text-gray-400">(optional)</span>
                </label>
                <select
                  id="heardAbout"
                  {...register("heardAbout")}
                  defaultValue=""
                  className="w-full h-[46px] bg-black/60 border border-white/[0.08] focus:border-primary/60 focus:bg-black/90 rounded-xl px-3.5 text-white font-barlow text-sm outline-none transition-all duration-200 [&>option]:bg-[#0c0c0c]"
                >
                  <option value="">Select one…</option>
                  {HEARD_ABOUT_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </div>

              <Turnstile
                siteKey={captcha.siteKey}
                onToken={captcha.onToken}
                onError={captcha.onError}
                resetKey={fetcher.data}
                action="contact"
              />

              {!isSending && fetcher.data?.error && (
                <p role="alert" className="rounded-xl border border-red-500/25 bg-red-500/[0.08] px-3.5 py-3 font-barlow text-sm leading-relaxed text-red-400 [html[data-theme=light]_&]:text-red-700">
                  {fetcher.data.error} You can also email{" "}
                  <a href={`mailto:${COMPANY.email}`} className="underline">{COMPANY.email}</a>.
                </p>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isSending || !captcha.ready}
                className="group/btn relative w-full h-[46px] px-6 rounded-[10px] text-sm font-semibold font-barlow text-white bg-primary-solid shadow-[0_2px_12px_rgba(10,132,255,0.4)] hover:bg-primary-solid-hover hover:shadow-[0_4px_20px_rgba(10,132,255,0.5)] hover:-translate-y-[2px] transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed active:scale-98"
              >
                <span>{isSending ? "Sending…" : isPartnership ? "Send partnership inquiry" : isSecurityQuote ? "Request a security quote" : "Send project details"}</span>
                {!isSending && (
                  <FiSend className="w-4 h-4 group-hover/btn:translate-x-1 group-hover/btn:-translate-y-0.5 transition-transform" />
                )}
              </button>
              <TurnstileStatus {...captcha} />
            </form>
            )}
          </div>

          {/* Right Info & Consultation (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            <ContactInfo contactInfo={rootData?.contactInfo ?? null} />
            <BookMeeting
              title={isPartnership ? "Discuss ongoing support" : undefined}
              topic={isPartnership ? "Digital Partnership" : undefined}
              description={isPartnership
                ? "Tell us what your team manages today and where you need regular support. We’ll discuss a practical first step."
                : isSecurityQuote
                ? "Tell us which systems matter most to your team. We’ll discuss the scope of a review and the support you may need afterward."
                : undefined}
            />
          </div>
        </div>
      </div>
      <BookingModal isOpen={isBookingOpen} onClose={() => setIsBookingOpen(false)} />
    </section>
  );
};

export default ContactFormAndInfo;
