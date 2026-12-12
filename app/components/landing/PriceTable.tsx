import { Link } from "react-router";
import type { PriceRow } from "~/data/answers";
import { PRICE_TABLE_COPY } from "~/data/answers/page-copy";

/**
 * Typical first-release prices for the core services, on the pricing guide.
 * Rows come from the buyer answers (the route's loader), so the numbers are
 * the estimator's and match each answer page.
 */
export default function PriceTable({ rows }: { rows: PriceRow[] }) {
  if (!rows.length) return null;
  const [service, release, scope, price, timeline] = PRICE_TABLE_COPY.columns;

  return (
    <section aria-labelledby="typical-prices" className="space-y-6">
      <div>
        <h2 id="typical-prices" className="text-2xl sm:text-3xl font-bold font-barlow text-white tracking-tight">
          {PRICE_TABLE_COPY.heading}
        </h2>
        <p className="mt-2 max-w-3xl text-sm text-gray-400 font-barlow leading-relaxed">{PRICE_TABLE_COPY.intro}</p>
      </div>

      {/* Desktop table */}
      <div className="hidden md:block overflow-hidden rounded-2xl border border-[#1f1f1f] bg-[#0e0e0e]">
        <table className="w-full border-collapse text-left font-barlow text-sm">
          <thead>
            <tr className="border-b border-white/[0.08] bg-white/[0.02]">
              {PRICE_TABLE_COPY.columns.map((column) => (
                <th
                  key={column}
                  scope="col"
                  className="px-5 py-4 font-mono text-xs font-bold uppercase tracking-wider text-gray-400"
                >
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.04]">
            {rows.map((row) => (
              <tr key={row.path} className="align-top">
                <td className="px-5 py-4 text-gray-400">{row.offering}</td>
                <th scope="row" className="px-5 py-4 font-semibold text-white">
                  <Link to={row.path} className="hover:text-primary hover:underline underline-offset-4">
                    {row.release}
                  </Link>
                </th>
                <td className="px-5 py-4 leading-snug text-gray-300">{row.scope}</td>
                <td className="whitespace-nowrap px-5 py-4 font-semibold text-white">{row.price}</td>
                <td className="whitespace-nowrap px-5 py-4 text-gray-300">{row.turnaround}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile cards */}
      <ul className="grid gap-3.5 md:hidden">
        {rows.map((row) => (
          <li key={row.path} className="space-y-3 rounded-2xl border border-[#1f1f1f] bg-[#0e0e0e] p-5">
            <p className="font-mono text-[11px] uppercase tracking-wider text-gray-500">
              <span className="sr-only">{service}: </span>
              {row.offering}
            </p>
            <h3 className="font-barlow text-base font-bold text-white">
              <span className="sr-only">{release}: </span>
              <Link to={row.path} className="hover:text-primary hover:underline underline-offset-4">
                {row.release}
              </Link>
            </h3>
            <p className="font-barlow text-sm leading-relaxed text-gray-400">
              <span className="sr-only">{scope}: </span>
              {row.scope}
            </p>
            <dl className="flex flex-wrap gap-x-8 gap-y-2 border-t border-white/[0.06] pt-3 font-barlow text-sm">
              <div>
                <dt className="font-mono text-[11px] uppercase tracking-wider text-gray-500">{price}</dt>
                <dd className="font-semibold text-white">{row.price}</dd>
              </div>
              <div>
                <dt className="font-mono text-[11px] uppercase tracking-wider text-gray-500">{timeline}</dt>
                <dd className="font-semibold text-white">{row.turnaround}</dd>
              </div>
            </dl>
          </li>
        ))}
      </ul>
    </section>
  );
}
