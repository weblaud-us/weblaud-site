import { useId, useState, type CSSProperties } from "react";
import { Calculator } from "lucide-react";
import SectionBadge from "~/components/ui/section-badge";
import { RoiCta } from "./roiCta";

const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 2,
  minimumFractionDigits: 0,
});
const hours = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 });

const fields = [
  { name: "weeklyHours", label: "Staff time spent each week", min: 0, unit: " hrs", step: "any", error: "Enter zero or more hours." },
  { name: "share", label: "Time you expect to free up", min: 0, max: 100, unit: "%", step: "any", error: "Enter a percentage from 0 to 100." },
  { name: "weeks", label: "Weeks worked on this each year", min: 1, max: 52, unit: " weeks", step: 1, error: "Enter a whole number from 1 to 52." },
  { name: "staffCost", label: "Hourly staff cost with overhead (USD)", min: 0, unit: "", step: "any", error: "Enter zero or more US dollars." },
] as const;

type Field = (typeof fields)[number];

const exampleValues = { weeklyHours: "20", share: "25", weeks: "52", staffCost: "40" };
const sliderCaps = { weeklyHours: 200, staffCost: 200 };

function fieldNumber(value: string, field: Field) {
  if (value === "") return null;
  const number = Number(value);
  if (!Number.isFinite(number) || number < field.min || ("max" in field && number > field.max)) return null;
  if (field.step === 1 && !Number.isInteger(number)) return null;
  return number;
}

function displayValue(value: number, field: Field) {
  if (field.name === "weeks" && value === 1) return "1 week";
  return field.name === "staffCost" ? `${usd.format(value)}/hr` : `${hours.format(value)}${field.unit}`;
}

const RoiCalculatorWidget = () => {
  const id = useId();
  const [values, setValues] = useState(exampleValues);
  const [includeStaffCost, setIncludeStaffCost] = useState(false);
  const [sliderLimits, setSliderLimits] = useState<typeof sliderCaps | null>(sliderCaps);
  const [weeklyHours, share, weeks, staffCost] = fields.map((field) => fieldNumber(values[field.name], field));

  const hoursFreed = weeklyHours === null || share === null ? null : weeklyHours * (share / 100);
  const annualHours = hoursFreed === null || weeks === null ? null : hoursFreed * weeks;
  const annualValue = !includeStaffCost || annualHours === null || staffCost === null ? null : annualHours * staffCost;
  const overflow = (annualHours !== null && !Number.isFinite(annualHours))
    || (annualValue !== null && !Number.isFinite(annualValue));

  function switchInputMode() {
    if (sliderLimits) {
      setSliderLimits(null);
      return;
    }

    // Keep exact values above the starter range reachable after switching modes.
    setSliderLimits({
      weeklyHours: Math.max(sliderCaps.weeklyHours, Math.ceil(weeklyHours ?? 0)),
      staffCost: Math.max(sliderCaps.staffCost, Math.ceil(staffCost ?? 0)),
    });
    setValues((current) => {
      const restored = { ...current };
      for (const field of fields) {
        if (fieldNumber(current[field.name], field) === null) restored[field.name] = exampleValues[field.name];
      }
      return restored;
    });
  }

  return (
    <section id="roi" aria-labelledby="roi-title" className="scroll-mt-24 bg-black px-4 py-16 sm:py-20 md:px-6 md:py-24">
      <div className="mx-auto max-w-7xl rounded-3xl border border-white/10 bg-[var(--bg-surface,#12151A)] p-6 sm:p-10 lg:p-12">
        <div className="grid grid-cols-1 items-center gap-9 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-14">
          <div className="min-w-0">
            <SectionBadge icon={<Calculator className="size-3.5" aria-hidden="true" />} text="Cost of manual work" badgeLabel="Staff time" color="#0a84ff" className="mb-4" />
            <h2 id="roi-title" className="text-balance font-barlow text-2xl font-bold tracking-tight text-white md:text-4xl">
              How many hours could you get back?
            </h2>
            <p className="mb-7 mt-4 max-w-xl font-barlow text-sm leading-relaxed text-gray-400 md:text-base">
              The starting numbers are an example. Adjust them for one workflow to see how much staff time you could free up.
            </p>

            <div className="space-y-3 sm:space-y-4">
              {fields.map((field) => {
                const fieldId = `${id}-${field.name}`;
                const value = fieldNumber(values[field.name], field);
                const invalid = values[field.name] !== "" && value === null;
                const maximum = "max" in field ? field.max : sliderLimits?.[field.name];
                const currentValue = value ?? Number(exampleValues[field.name]);
                const progress = sliderLimits && maximum !== undefined
                  ? `${((currentValue - field.min) / (maximum - field.min)) * 100}%`
                  : undefined;
                const isCostField = field.name === "staffCost";
                return (
                  <div key={field.name}>
                    {isCostField && (
                      <div className="flex flex-wrap items-center justify-between gap-x-4 border-t border-white/10 pt-1">
                        <label className="inline-flex min-h-11 cursor-pointer items-center gap-2.5 font-barlow text-sm font-medium text-white">
                          <input type="checkbox" checked={includeStaffCost} onChange={(event) => setIncludeStaffCost(event.target.checked)} className="wl-roi-cost size-4 shrink-0 cursor-pointer accent-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary" />
                          Include hourly staff cost
                        </label>
                        <button
                          type="button"
                          onClick={switchInputMode}
                          className="inline-flex min-h-11 cursor-pointer items-center rounded-sm font-barlow text-sm font-medium text-gray-400 underline underline-offset-4 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                        >
                          {sliderLimits ? "Enter exact values" : "Use sliders"}
                        </button>
                      </div>
                    )}
                    {(!isCostField || includeStaffCost) && (
                      <div className={isCostField ? "mt-3" : undefined}>
                        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                          <label htmlFor={fieldId} className="font-barlow text-sm font-medium text-white">{field.label}</label>
                          {sliderLimits && <span aria-hidden="true" className="font-mono text-sm font-semibold text-primary tabular-nums">{displayValue(currentValue, field)}</span>}
                        </div>
                        <input
                          id={fieldId}
                          type={sliderLimits ? "range" : "number"}
                          inputMode={field.step === 1 ? "numeric" : "decimal"}
                          min={field.min}
                          max={maximum}
                          step={sliderLimits && Number.isInteger(currentValue) ? 1 : field.step}
                          value={values[field.name]}
                          onChange={(event) => {
                            const nextValue = sliderLimits ? String(Math.round(event.target.valueAsNumber)) : event.target.value;
                            setValues((current) => ({ ...current, [field.name]: nextValue }));
                          }}
                          aria-valuetext={sliderLimits ? displayValue(currentValue, field) : undefined}
                          aria-invalid={invalid || undefined}
                          aria-describedby={invalid ? `${fieldId}-error` : undefined}
                          style={progress ? ({ "--wl-range-progress": progress } as CSSProperties) : undefined}
                          className={sliderLimits
                            ? "wl-roi-range block h-11 w-full cursor-pointer rounded-md accent-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                            : "mt-2 min-h-11 w-full rounded-lg border border-white/20 bg-black/50 px-3 py-2 text-base text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary aria-invalid:border-red-400"}
                        />
                        {invalid && <p id={`${fieldId}-error`} className="text-sm text-red-300">{field.error}</p>}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="min-w-0 rounded-2xl border border-primary/30 bg-linear-to-br from-primary/15 to-transparent p-5 sm:p-8">
            <div aria-live="polite" aria-atomic="true">
              {overflow ? (
                <p className="text-gray-300">Enter smaller numbers to see an estimate.</p>
              ) : annualHours !== null && hoursFreed !== null ? (
                <dl className="space-y-6">
                  <div>
                    <dt className="font-mono text-xs tracking-wide text-gray-400">Estimated hours freed per year</dt>
                    <dd className="mt-2 flex flex-wrap items-baseline gap-x-2 gap-y-1 font-barlow text-5xl font-bold leading-none text-primary tabular-nums sm:text-6xl">
                      <span>{hours.format(annualHours)}</span>
                      <span className="text-lg font-medium text-gray-400">hrs</span>
                    </dd>
                  </div>
                  <div className="grid gap-4 border-t border-white/10 pt-5 min-[380px]:grid-cols-2">
                    <div>
                      <dt className="text-xs text-gray-400">Estimated hours freed per week</dt>
                      <dd className="mt-1 font-barlow text-2xl font-bold text-white tabular-nums">{hours.format(hoursFreed)} hrs</dd>
                    </div>
                    {annualValue !== null && (
                      <div>
                        <dt className="text-xs text-gray-400">Estimated annual value of staff time</dt>
                        <dd className="mt-1 font-barlow text-2xl font-bold text-white tabular-nums">{usd.format(annualValue)} <span className="text-sm font-medium text-gray-400">USD</span></dd>
                      </div>
                    )}
                  </div>
                </dl>
              ) : (
                <p className="text-gray-300">Enter the weekly hours, percentage, and weeks per year to see an estimate.</p>
              )}
            </div>

            <RoiCta to="/calculator" className="mt-7 w-full">Get a budget estimate</RoiCta>
            <p className="mt-4 text-xs leading-relaxed text-gray-400">
              This is an estimate of staff time. Cash impact depends on how you use that time. Budget for the build and running costs separately.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default RoiCalculatorWidget;
