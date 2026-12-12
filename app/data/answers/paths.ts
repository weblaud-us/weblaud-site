/** URL helpers for /answers. Separate from index.ts so links don't pull in the collection. */
export const ANSWERS_PATH = "/answers";

export const answerPath = (slug: string) => `${ANSWERS_PATH}/${slug}`;
