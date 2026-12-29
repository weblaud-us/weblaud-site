import type { Route } from "./+types/answers.$slug";
import AnswerPage from "~/components/answers/AnswerPage";
import { answerView, getAnswer } from "~/data/answers";
import { buildAnswerMeta } from "~/lib/answer-schema";
import { loadPublicTeam } from "~/lib/team.server";

export function headers() {
  return {
    "Cache-Control": "private, no-store",
  };
}

export async function loader({ params }: Route.LoaderArgs) {
  const answer = getAnswer(params.slug);
  if (!answer) {
    throw new Response("Not Found", { status: 404 });
  }
  return { view: answerView(answer, await loadPublicTeam()) };
}

export function meta({ data }: Route.MetaArgs) {
  if (!data?.view) return [{ title: "Not Found" }];
  return buildAnswerMeta(data.view);
}

export default function AnswerRoute({ loaderData }: Pick<Route.ComponentProps, "loaderData">) {
  return <AnswerPage view={loaderData.view} />;
}
