import type { Route } from "./+types/solutions.$slug";
import IntentLandingPage from "~/components/landing/IntentLandingPage";
import { buildLandingMeta } from "~/lib/landing-schema";
import { getSolutionPage } from "~/data/landing";
import { answerCardsForServicePath, serviceRangeForPath } from "~/data/answers";

export function headers() {
  return {
    "Cache-Control": "public, max-age=300, s-maxage=3600",
  };
}

export async function loader({ params }: Route.LoaderArgs) {
  const config = getSolutionPage(params.slug);
  if (!config) {
    throw new Response("Not Found", { status: 404 });
  }
  return {
    config,
    buyerQuestions: answerCardsForServicePath(config.path),
    serviceRange: serviceRangeForPath(config.path),
  };
}

export function meta({ data }: Route.MetaArgs) {
  if (!data?.config) return [{ title: "Not Found" }];
  return buildLandingMeta(data.config, { serviceRange: data.serviceRange });
}

export default function SolutionSlugPage({ loaderData }: Pick<Route.ComponentProps, "loaderData">) {
  return <IntentLandingPage config={loaderData.config} buyerQuestions={loaderData.buyerQuestions} />;
}
