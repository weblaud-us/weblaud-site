import { useEffect, useRef, useState } from "react";
import { useFetcher } from "react-router";
import { useForm } from "react-hook-form";
import { FiAlertCircle, FiArrowRight, FiCheckCircle, FiMail } from "react-icons/fi";
import { Input } from "~/components/ui/input";
import { Textarea } from "~/components/ui/textarea";
import { Label } from "~/components/ui/label";
import { Select } from "~/components/ui/select";
import { HEARD_ABOUT_OPTIONS } from "~/lib/leads";
import { track } from "~/lib/analytics";
import {
  estimateEmailMessage,
  estimateSelectionKey,
  type EstimateReceipt,
  type EstimateSelection,
  type EstimateSubmissionResponse,
  type EstimateSummary,
} from "~/lib/calculator";
import { Turnstile, TurnstileStatus, useTurnstile } from "~/components/ui/turnstile";

interface LeadFormFields {
  name: string;
  email: string;
  company: string;
  phone: string;
  notes: string;
  /** Optional "How did you hear about us?" — see HEARD_ABOUT_OPTIONS. */
  heardAbout: string;
  /** Honeypot — hidden from humans, irresistible to bots. */
  website: string;
}

interface LeadFormProps {
  selection: EstimateSelection;
  estimate: EstimateSummary;
  receipt?: EstimateReceipt;
  onSubmitted: (receipt: EstimateReceipt, showConfirmation: boolean) => void;
}

interface PendingRequest {
  submissionId: string;
  scopeKey: string;
  preview: EstimateReceipt;
  heardAbout: string;
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <div className="mt-1 flex items-center gap-1.5 text-red-400 [html[data-theme=light]_&]:text-red-700">
      <FiAlertCircle className="w-3 h-3 text-red-400 shrink-0" aria-hidden="true" />
      <p id={id} className="font-barlow text-xs">{message}</p>
    </div>
  );
}

export function LeadForm({ selection, estimate, receipt, onSubmitted }: LeadFormProps) {
  const fetcher = useFetcher<EstimateSubmissionResponse>();
  const isSending = fetcher.state !== "idle";
  const captcha = useTurnstile();
  const sequence = useRef(0);
  const lastHandled = useRef<string | null>(null);
  const [pending, setPending] = useState<PendingRequest | null>(null);
  const scopeKey = estimateSelectionKey(selection);
  const response = !isSending && pending?.submissionId === fetcher.data?.submissionId ? fetcher.data : undefined;

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LeadFormFields>();

  useEffect(() => {
    if (!pending || !response?.ok || lastHandled.current === response.submissionId) return;
    lastHandled.current = response.submissionId;
    track("generate_lead", {
      form: "estimate",
      heard_about: pending.heardAbout || undefined,
    });
    onSubmitted(response.receipt ?? pending.preview, pending.scopeKey === scopeKey);
  }, [onSubmitted, pending, response, scopeKey]);

  const onValid = (data: LeadFormFields) => {
    const submissionId = String(++sequence.current);
    setPending({
      submissionId,
      scopeKey,
      heardAbout: data.heardAbout,
      preview: { selection, result: estimate, emailStatus: "unknown" },
    });
    fetcher.submit(
      {
        ...data,
        submissionId,
        projectTypeId: selection.projectTypeId,
        featureIds: selection.featureIds.join(","),
        speedId: selection.speedId,
        captchaToken: captcha.token ?? "",
      },
      { method: "post" },
    );
  };

  if (receipt && receipt.emailStatus !== "unavailable") {
    return (
      <div className="mt-6 rounded-xl border border-emerald-500/25 bg-emerald-500/[0.06] p-4 text-center" role="status">
        <div className="inline-flex items-center gap-2 text-emerald-400 font-barlow font-semibold text-sm">
          <FiCheckCircle aria-hidden="true" />
          <span>Estimate request received.</span>
        </div>
        <p className="text-xs text-gray-400 font-barlow mt-2">
          {estimateEmailMessage(receipt.emailStatus)}
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit(onValid)}
      noValidate
      className="rounded-2xl border border-white/10 bg-card-bg/75 p-4 text-left sm:p-6"
    >
      <div className="mb-5 flex flex-wrap items-start gap-3 border-b border-white/[0.08] pb-4 sm:items-center">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-primary/20 bg-primary/10 text-primary">
          <FiMail className="size-4" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1 basis-40">
          <h3 className="font-barlow text-lg font-bold text-white">Get a copy of your estimate</h3>
          <p className="mt-1 font-barlow text-sm leading-relaxed text-gray-400">
            We’ll email the budget, timeline, and options you selected.
          </p>
        </div>
        <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-gray-400">
          Optional
        </span>
      </div>

      {receipt?.emailStatus === "unavailable" && (
        <p role="status" className="mb-4 rounded-xl border border-amber-500/25 bg-amber-500/[0.08] px-3.5 py-3 font-barlow text-sm text-amber-300 [html[data-theme=light]_&]:text-amber-800">
          {estimateEmailMessage(receipt.emailStatus)}
        </p>
      )}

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

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="estimate-name">Name</Label>
          <Input
            id="estimate-name"
            autoComplete="name"
            aria-required="true"
            aria-invalid={errors.name ? true : undefined}
            aria-describedby={errors.name ? "estimate-name-error" : undefined}
            className={`mt-1.5 ${errors.name ? "border-red-500" : ""}`}
            {...register("name", {
              required: "Name is required",
              minLength: { value: 2, message: "Name must be at least 2 characters" },
            })}
          />
          <FieldError id="estimate-name-error" message={errors.name?.message} />
        </div>

        <div>
          <Label htmlFor="estimate-email">Work email</Label>
          <Input
            id="estimate-email"
            type="email"
            autoComplete="email"
            aria-required="true"
            aria-invalid={errors.email ? true : undefined}
            aria-describedby={errors.email ? "estimate-email-error" : undefined}
            className={`mt-1.5 ${errors.email ? "border-red-500" : ""}`}
            {...register("email", {
              required: "Email is required",
              pattern: {
                value: /^[^@\s]+@[^@\s]+\.[^@\s]+$/,
                message: "Enter a valid email address",
              },
            })}
          />
          <FieldError id="estimate-email-error" message={errors.email?.message} />
        </div>

        <div>
          <Label htmlFor="estimate-company">
            Company <span className="text-gray-500">(optional)</span>
          </Label>
          <Input
            id="estimate-company"
            autoComplete="organization"
            className="mt-1.5"
            {...register("company")}
          />
        </div>

        <div>
          <Label htmlFor="estimate-phone">
            Phone <span className="text-gray-500">(optional)</span>
          </Label>
          <Input
            id="estimate-phone"
            type="tel"
            autoComplete="tel"
            className="mt-1.5"
            {...register("phone")}
          />
        </div>

        <div className="sm:col-span-2">
          <Label htmlFor="estimate-heard-about">
            How did you hear about us?{" "}
            <span className="text-gray-500">(optional)</span>
          </Label>
          <Select
            id="estimate-heard-about"
            defaultValue=""
            className="mt-1.5 w-full py-2.5"
            {...register("heardAbout")}
          >
            <option value="">Select one…</option>
            {HEARD_ABOUT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </Select>
        </div>

        <div className="sm:col-span-2">
          <Label htmlFor="estimate-notes">
            Anything else we should know?{" "}
            <span className="text-gray-500">(optional)</span>
          </Label>
          <Textarea
            id="estimate-notes"
            className="mt-1.5 h-20"
            {...register("notes")}
          />
        </div>
      </div>

      <Turnstile
        siteKey={captcha.siteKey}
        onToken={captcha.onToken}
        onError={captcha.onError}
        resetKey={fetcher.data}
        action="estimate"
        className="mt-4"
      />

      {response && !response.ok && pending?.scopeKey === scopeKey && (
        <p role="alert" className="mt-4 rounded-xl border border-red-500/25 bg-red-500/[0.08] px-3.5 py-3 font-barlow text-sm text-red-400 [html[data-theme=light]_&]:text-red-700">
          {response.error}
        </p>
      )}

      <div className="flex justify-end mt-5">
        <button
          type="submit"
          disabled={isSending || !captcha.ready}
          className="group inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-primary-solid px-4.5 py-2 font-barlow text-sm font-semibold text-white shadow-md shadow-blue-500/25 transition-all duration-300 hover:bg-primary-solid-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:pointer-events-none disabled:opacity-60 motion-safe:hover:scale-[1.02] sm:w-auto sm:px-5"
        >
          <span>{isSending ? "Sending estimate…" : "Email me this estimate"}</span>
          {!isSending && (
            <span className="flex items-center justify-center w-5 h-5 rounded-full bg-white/20 group-hover:bg-white/30 transition-colors duration-300">
              <FiArrowRight className="w-3 h-3 text-white -rotate-45 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-300" />
            </span>
          )}
        </button>
      </div>
      <div className="text-right">
        <TurnstileStatus {...captcha} />
      </div>
    </form>
  );
}
