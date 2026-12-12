import type { Route } from "./+types/software-development-cost";
import IntentLandingPage from "~/components/landing/IntentLandingPage";
import PriceTable from "~/components/landing/PriceTable";
import { buildLandingMeta } from "~/lib/landing-schema";
import { softwareDevelopmentCostPage } from "~/data/landing";
import { priceRows } from "~/data/answers";

export function headers() {
  return {
    "Cache-Control": "public, max-age=300, s-maxage=3600",
  };
}

export function loader() {
  return { priceRows: priceRows() };
}

export function meta({ data }: Route.MetaArgs) {
  return buildLandingMeta(softwareDevelopmentCostPage, { priceRows: data?.priceRows });
}

export default function SoftwareDevelopmentCostPage({ loaderData }: Pick<Route.ComponentProps, "loaderData">) {
  return (
    <IntentLandingPage config={softwareDevelopmentCostPage}>
      <PriceTable rows={loaderData.priceRows} />
    </IntentLandingPage>
  );
}
