import type { Route } from "./+types/calculator";
import ProjectCalculator from "~/components/calculator/projectCalculator";
import Discuss from "~/components/aboutUs/discuss";
import {
  apiFetch,
  fetchOptional,
  ApiError,
  captchaHeader,
  withClientContext,
} from "~/lib/api.server";
import {
  DEFAULT_CALCULATOR_CONFIG,
  isUsableConfig,
  presentCalculatorConfig,
} from "~/lib/calculator-defaults";
import type { CalculatorConfig } from "~/lib/types";
import type { EstimateReceipt, EstimateSubmissionResponse } from "~/lib/calculator";
import { readAttribution } from "~/lib/attribution";
import { parseHeardAbout } from "~/lib/leads";

export async function loader() {
  const config = await fetchOptional<CalculatorConfig | null>(
    "/calculator-config",
    null,
  );

  // An unreachable API and a seeded-but-cleared document are equally unusable,
  // so both fall back to the published defaults rather than an empty wizard.
  if (!isUsableConfig(config)) {
    return { config: DEFAULT_CALCULATOR_CONFIG, usingFallbackConfig: true };
  }

  return { config: presentCalculatorConfig(config), usingFallbackConfig: false };
}

export async function action({ request }: Route.ActionArgs): Promise<EstimateSubmissionResponse> {
  const formData = await request.formData();
  const submissionId = String(formData.get("submissionId") ?? "").slice(0, 64);

  // Honeypot: a bot filled a field no human can see. Report success so it has
  // nothing to tune against, but store nothing.
  if (String(formData.get("website") ?? "").trim()) {
    return { submissionId, ok: true };
  }

  const featureIds = String(formData.get("featureIds") ?? "")
    .split(",")
    .map((id) => id.trim())
    .filter(Boolean);

  const optional = (key: string) => {
    const value = String(formData.get(key) ?? "").trim();
    return value || undefined;
  };

  try {
    const estimate = await withClientContext(request, () =>
      apiFetch<Partial<EstimateReceipt>>("/estimates/submit", {
        method: "POST",
        // Verified by the backend (CaptchaGuard) — see turnstile.tsx.
        headers: captchaHeader(formData),
        body: {
          name: String(formData.get("name") ?? "").trim(),
          email: String(formData.get("email") ?? "").trim(),
          company: optional("company"),
          phone: optional("phone"),
          notes: optional("notes"),
          projectTypeId: String(formData.get("projectTypeId") ?? ""),
          featureIds,
          speedId: String(formData.get("speedId") ?? ""),
          heardAbout: parseHeardAbout(formData.get("heardAbout")),
          attribution: readAttribution(request),
        },
      }),
    );
    const receipt = estimate?.selection && estimate.result
      ? {
          selection: {
            projectTypeId: estimate.selection.projectTypeId,
            featureIds: estimate.selection.featureIds,
            speedId: estimate.selection.speedId,
          },
          result: {
            totalWeeks: estimate.result.totalWeeks,
            costMin: estimate.result.costMin,
            costMax: estimate.result.costMax,
          },
          emailStatus: estimate.emailStatus ?? "unknown",
        } satisfies EstimateReceipt
      : undefined;
    return { submissionId, ok: true, receipt };
  } catch (err) {
    return {
      submissionId,
      ok: false,
      error: err instanceof ApiError ? err.message : "We couldn't send your estimate. Please try again.",
    };
  }
}

export function headers() {
  return {
    "Cache-Control": "public, max-age=300, s-maxage=3600",
  };
}

export function meta({ }: Route.MetaArgs) {
  const title = "Software Project Cost Estimator | Weblaud";
  const description = "Choose what your first release should do to see a planning range for your budget and timeline. Get an estimate without entering your email.";
  return [
    { title },
    { name: "description", content: description },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { property: "og:type", content: "website" },
    { property: "og:url", content: "https://weblaud.com/calculator" },
    { property: "og:image", content: "https://weblaud.com/og-image.jpg" },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: title },
    { name: "twitter:description", content: description },
    { name: "twitter:image", content: "https://weblaud.com/og-image.jpg" },
    {
      "script:ld+json": {
        "@context": "https://schema.org",
        "@type": "WebApplication",
        name: title,
        url: "https://weblaud.com/calculator",
        applicationCategory: "BusinessApplication",
        operatingSystem: "All",
        browserRequirements: "Requires JavaScript",
        provider: {
          "@type": "Organization",
          name: "Weblaud LLC",
          url: "https://weblaud.com",
        },
      },
    },
    { tagName: "link", rel: "canonical", href: "https://weblaud.com/calculator" },
  ];
}

export default function CalculatorRoute({ loaderData }: Route.ComponentProps) {
  return (
    <div className="bg-black text-white pt-20 sm:pt-24 md:pt-32 min-h-screen">
      <div className="max-w-7xl mx-auto px-2.5 sm:px-6 lg:px-8">
        <ProjectCalculator
          config={loaderData.config}
          usingFallbackConfig={loaderData.usingFallbackConfig}
        />
      </div>
      <Discuss />
    </div>
  );
}
