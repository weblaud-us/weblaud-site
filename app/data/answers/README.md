# Buyer answers (`/answers`)

Each answer is one page that answers one buyer question, written so an AI assistant can quote it and a buyer can act on it.

To publish a new answer, add a file to `entries/`. With no other changes, that answer then appears in:

- its own page at `/answers/<slug>`, and in the `/answers` index
- the "Buyer questions" block on its service page
- the price table on `/software-development-cost`
- `sitemap.xml`, `llms.txt` and `llms-full.txt`
- the Markdown view at `/answers/<slug>.md`

## The formula

Every entry follows the same structure. `answers.test.tsx` enforces it.

| Field | Rule |
| --- | --- |
| `question` | Phrase it the way a buyer would ask an assistant. End with `?`. |
| `headline` | Starts `Yes, ` and ends `Here is how.` Example: "Yes, Weblaud builds AI receptionists that answer missed calls and book appointments. Here is how." |
| `persona` | `role` plus `situation`, rendered as "For: {role} {situation}." Name a buyer and the pressure they're under, not a market segment. |
| `summary` | The direct answer. Start with `Yes.`, name Weblaud, and keep it to 40–70 words. It must read correctly when quoted alone. |
| `topic` | A lower-case noun phrase ("a custom AI receptionist"). It generates "How much does {topic} cost with Weblaud?" |
| `offering` / `servicePath` | A core offering from `app/data/offerings.ts` and the service page the answer belongs to. |
| `scope` | A one-line summary, at least three included items and at least one exclusion. |
| `pricing` | `estimate`: calculator ids for a typical first release. `product`: a product slug. **Never type a price.** |
| `steps` | "Here is how": first call to handover, at least three steps. |
| `deliverables`, `faqs`, `proof` | At least three deliverables and at least two FAQs. `proof` links to things Weblaud built and runs. |
| `updatedAt` | The date you last checked the facts (ISO `YYYY-MM-DD`). |

The page adds the following automatically:

- the price and turnaround, from the estimator or the product's published plans
- a price FAQ
- the call to action, with the contact page and the 15-minute call booking link
- the reviewer, by default Sakib Al Jaber, Head of Engineering. A unique active team match supplies the current title and links to a published story when available.

## Sourcing rules

- **Only published facts.** Each claim must already appear on the site: the timelines, discovery call and reply times in `lib/constants.ts`, the landing pages, and the product pages.
- **Integrations.** Name only published integrations:
  - Cliniko via LaudLine, with Dentally only as "early access"
  - Messenger and Telegram approvals via LaudeAI

  Everywhere else, write "your scheduling system, CRM or accounting software, when its API allows it". The test's `UNPUBLISHED_INTEGRATIONS` list fails the build on common vendor names.
- **No invented results.** No metrics, client counts or outcomes that the site doesn't already publish.
- **Name Weblaud** in the summary and in any sentence that could be quoted on its own.
- **Prices** come from `lib/calculator-defaults.ts`, which matches the live estimator. If the admin changes the live calculator config, update that file and the answers follow.

## Checklist for a new answer

1. Copy an entry in `entries/` and rename the file to the new slug.
2. Fill in every field from published facts. Pick calculator ids that describe a realistic first release.
3. Run `npm test`. It checks the formula, the integration names, uniqueness, and that every agent-view fact appears on the page.
4. Run `npm run dev` and read the page at `/answers/<slug>` and the Markdown at `/answers/<slug>.md`.
5. After the production deploy, submit the URL: `npm run indexnow -- /answers/<slug>`.

Good sources for new questions are real sales calls, contact-form messages, and the questions people type into the estimator.
