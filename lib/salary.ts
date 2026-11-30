// lib/salary.ts — shared salary parsing / formatting helper.
//
// WHY THIS EXISTS
// ---------------
// Salary strings on HireSkys arrive as free text from many sources
// (employer posts, scraped/imported listings, partner feeds) and were
// previously parsed at each call site with bare number regexes, e.g.
//   job.salary_range.match(/\d+(?:,\d+)*/g)
//   .map(n => n < 1000 ? n * 1000 : n)          // <-- "25" €/hour -> 25,000
//   `$${Math.round(avg / 1000)}k/yr`            // <-- any number -> "/yr"
//
// That produced two classes of wrong figures that reached users:
//  * Alan Salaries tab: "25-30 €/hour (flexible) + 500-750 €/day for
//    on-site events" -> numbers [25, 30, 500, 750], each < 1000 got
//    x1000, max 750,000 rendered as "$750k/yr". An hourly rate and a
//    daily rate were silently treated as annual salaries.
//  * Salesloft companies list: a stored avg_salary_num of ~2,000 was
//    rendered as "Avg: $2k/yr" — a $2k annual salary is not a plausible
//    full-time figure and almost certainly a bad upstream average.
//
// RULES (locked — do not "improve" by guessing hours)
// ----------------------------------------------------
// 1. NEVER annualize a non-annual rate. There is no assumed
//    hours/week, days/year or weeks/year anywhere in this file.
//    An hourly/daily/weekly/monthly rate can only ever be displayed
//    with its own unit, never as "/yr".
// 2. Annualize ONLY when the unit is already annual (explicit
//    "/yr", "/year", "per year", "annually", "yearly", ...).
// 3. When no reliable annual figure can be derived, return
//    "Not Disclosed" — never invent one, never show a rate with
//    the wrong unit attached.
// 4. A string containing TWO different rate units (e.g. an hourly
//    rate plus a daily rate) is "mixed" and has no single unit:
//    it parses to unit "unknown" and annualizes to null.
// 5. Implausibly low annual figures are unreliable, not real:
//    an annual amount below MIN_PLAUSIBLE_ANNUAL (per currency,
//    see below) annualizes to null -> "Not Disclosed". A $2k/yr
//    figure is the motivating case: it is possible in the abstract
//    (a tiny stipend) but not plausible as a full-time remote-job
//    salary, and in practice it is a parsing/averaging artefact.
//    The floor is a heuristic, not a fact — tune the constant,
//    do not special-case individual companies.
// 6. No currency conversion is ever performed. A € figure stays €,
//    a PHP figure stays PHP; only the symbol/label is preserved.
//    "$" with no other signal is treated as USD.

export type SalaryUnit =
  | 'hourly'
  | 'daily'
  | 'weekly'
  | 'monthly'
  | 'annual'
  | 'unknown';

export type SalaryCurrency = 'USD' | 'EUR' | 'GBP' | 'PHP' | 'unknown';

export type ParsedSalary = {
  /** Raw input, trimmed. */
  raw: string;
  /** Detected currency symbol/code. */
  currency: SalaryCurrency;
  /** Detected rate unit. 'unknown' when no unit marker, or mixed units. */
  unit: SalaryUnit;
  /** Lower bound of the range (or the single amount). Null when unparseable. */
  min: number | null;
  /** Upper bound of the range (or the single amount). Null when unparseable. */
  max: number | null;
  /** Midpoint of a range, or the single amount. Null when unparseable. */
  amount: number | null;
  /** True when the string held a range (two numbers). */
  isRange: boolean;
  /** True when the string held rates in two or more different units. */
  mixedUnits: boolean;
};

/** Annual figures below this are treated as unreliable (rule 5).
 *  Per-currency floors: $/€/£ 5,000/yr; PHP ₱120,000/yr (~$2k, a
 *  realistic low-end full-time floor in pesos). 'unknown' currency
 *  uses the USD floor. These are heuristics — tune here, nowhere else. */
export const MIN_PLAUSIBLE_ANNUAL: Record<SalaryCurrency, number> = {
  USD: 5000,
  EUR: 5000,
  GBP: 5000,
  PHP: 120000,
  unknown: 5000,
};

export const NOT_DISCLOSED = 'Not Disclosed';

const DISCLOSED_RE = /not\s+disclosed|not\s+mentioned|not\s+specified|n\/a|competitive|negotiable|tbd|to\s+be\s+discussed/i;

/** Unit markers, checked in an order that prefers the most specific match.
 *  NOTE: do NOT anchor the group with a leading \b before a "/unit"
 *  alternative — after a currency symbol ("€/day") there is no word
 *  boundary before the "/", so /\b\/day/ never matches there. Each
 *  alternative carries its own boundary (or none, for the "/" forms). */
const UNIT_MARKERS: Array<[SalaryUnit, RegExp]> = [
  ['hourly', /(?:per\s+hour|\/hour|\/hr\b|hourly|per\s+hr\b|\bhour\b|\bhr\b)/i],
  ['daily', /(?:per\s+day|\/day|daily|per\s+diem|\bday\b)/i],
  ['weekly', /(?:per\s+week|\/week|weekly|\bweek\b)/i],
  ['monthly', /(?:per\s+month|\/month|\/mo\b|monthly|\ba\s+month\b|per\s+mo\b|\bmonth\b)/i],
  ['annual', /(?:per\s+year|\/year|\/yr\b|per\s+annum|annually|annual|yearly|\ba\s+year\b|p\.?\s*a\.?\b|\byear\b|\byr\b)/i],
];

/** A number with optional thousands separators, decimals and a k/K suffix:
 *  "142,000" | "143,997" | "190k" | "2.5k" | "25" */
const NUMBER_RE = /(\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+(?:\.\d+)?)\s*([kK])?/g;

function detectCurrency(raw: string): SalaryCurrency {
  if (/₱|\bPHP\b/i.test(raw)) return 'PHP';
  if (/€/.test(raw)) return 'EUR';
  if (/£/.test(raw)) return 'GBP';
  if (/\$/.test(raw)) return 'USD';
  return 'unknown';
}

function currencySymbol(currency: SalaryCurrency): string {
  switch (currency) {
    case 'USD':
      return '$';
    case 'EUR':
      return '€';
    case 'GBP':
      return '£';
    case 'PHP':
      return 'PHP ';
    default:
      return '$';
  }
}

function detectUnits(raw: string): SalaryUnit[] {
  const found: SalaryUnit[] = [];
  for (const [unit, re] of UNIT_MARKERS) {
    if (re.test(raw)) found.push(unit);
  }
  return found;
}

/**
 * Parse a free-text salary string into { amount, unit } (+ range/currency).
 * Returns null when the string carries no usable salary at all
 * (empty, "Not Disclosed", "N/A", "Competitive", zero amounts, no numbers).
 *
 * Examples:
 *   "25-30 €/hour"                       -> { min: 25, max: 30, unit: 'hourly', currency: 'EUR' }
 *   "$190k/yr"                           -> { min: 190000, max: 190000, unit: 'annual', currency: 'USD' }
 *   "PHP 142,000-$143,997"               -> { min: 142000, max: 143997, unit: 'unknown', currency: 'PHP' }
 *   "25-30 €/hour + 500-750 €/day ..."   -> { unit: 'unknown', mixedUnits: true }
 */
export function parseSalary(input: string | null | undefined): ParsedSalary | null {
  if (input == null) return null;
  const raw = String(input).trim();
  if (!raw) return null;
  if (DISCLOSED_RE.test(raw)) return null;

  const currency = detectCurrency(raw);
  const units = detectUnits(raw);
  // Two different units in one string (hourly + daily, ...) -> no single unit.
  const mixedUnits = new Set(units).size > 1;
  const unit: SalaryUnit = mixedUnits ? 'unknown' : units[0] ?? 'unknown';

  const values: number[] = [];
  for (const m of raw.matchAll(NUMBER_RE)) {
    let n = parseFloat(m[1].replace(/,/g, ''));
    if (m[2]) n *= 1000; // "k" suffix: 190k -> 190,000 ; 2k -> 2,000
    if (Number.isFinite(n) && n > 0) values.push(n);
  }
  if (values.length === 0) return null;

  const min = Math.min(...values);
  const max = Math.max(...values);
  return {
    raw,
    currency,
    unit,
    min,
    max,
    amount: (min + max) / 2,
    isRange: values.length > 1,
    mixedUnits,
  };
}

/**
 * Annualize ONLY when the parsed unit is already annual (rule 2).
 * Returns { min, max } in the original currency, or null when:
 *  - the input is null / undisclosed / unparseable,
 *  - the unit is hourly/daily/weekly/monthly/unknown (never guessed),
 *  - the units were mixed,
 *  - the annual amount is implausibly low (rule 5).
 * Note: the plausibility floor is checked against the range's MAX, so a
 * range like "$4k-$6k/yr" (max above the floor) still annualizes; a
 * range entirely below the floor does not.
 */
export function toAnnualRange(
  input: string | ParsedSalary | null | undefined,
): { min: number; max: number; currency: SalaryCurrency } | null {
  const parsed = typeof input === 'string' || input == null ? parseSalary(input) : input;
  if (!parsed) return null;
  if (parsed.unit !== 'annual') return null;
  if (parsed.min == null || parsed.max == null) return null;
  if (parsed.max < MIN_PLAUSIBLE_ANNUAL[parsed.currency]) return null;
  return { min: parsed.min, max: parsed.max, currency: parsed.currency };
}

/** Compact "k" formatting for an annual amount: 190000 -> "$190k", 2500 -> "$2,500". */
function formatAnnualAmount(amount: number, currency: SalaryCurrency): string {
  const sym = currencySymbol(currency);
  if (amount >= 1000) {
    const k = amount / 1000;
    const kStr = Number.isInteger(k) ? String(k) : k.toFixed(1).replace(/\.0$/, '');
    return `${sym}${kStr}k`;
  }
  return `${sym}${Math.round(amount).toLocaleString('en-US')}`;
}

function formatPlainAmount(amount: number, currency: SalaryCurrency): string {
  const sym = currencySymbol(currency);
  return `${sym}${Math.round(amount).toLocaleString('en-US')}`;
}

/**
 * Format as an ANNUAL figure, or "Not Disclosed".
 * This is the formatter for every "/yr" display (company averages,
 * "Highest Compensation", sort labels). It NEVER renders an
 * hourly/daily/weekly/monthly/unknown-unit rate as annual — those
 * all return "Not Disclosed" here. Use formatSalary() instead if
 * the rate itself (with its own unit) should be shown.
 */
export function formatAnnualSalary(input: string | ParsedSalary | null | undefined): string {
  const annual = toAnnualRange(input);
  if (!annual) return NOT_DISCLOSED;
  if (annual.min === annual.max) return `${formatAnnualAmount(annual.min, annual.currency)}/yr`;
  return `${formatAnnualAmount(annual.min, annual.currency)}–${formatAnnualAmount(annual.max, annual.currency)}/yr`;
}

/**
 * Format a stored annual NUMBER (e.g. a company's avg_salary_num from
 * Typesense) as an annual figure, or "Not Disclosed". Same guards as
 * formatAnnualSalary: zero/negative, non-finite, and implausibly low
 * (< MIN_PLAUSIBLE_ANNUAL, USD assumed when no currency is known)
 * all return "Not Disclosed" instead of a bogus "$2k/yr".
 */
export function formatAnnualNumber(
  amount: number | null | undefined,
  currency: SalaryCurrency = 'USD',
): string {
  if (amount == null || !Number.isFinite(amount) || amount <= 0) return NOT_DISCLOSED;
  if (amount < MIN_PLAUSIBLE_ANNUAL[currency]) return NOT_DISCLOSED;
  return `${formatAnnualAmount(amount, currency)}/yr`;
}

/** Unit suffix for display with the rate's own unit. */
function unitSuffix(unit: SalaryUnit): string {
  switch (unit) {
    case 'hourly':
      return '/hour';
    case 'daily':
      return '/day';
    case 'weekly':
      return '/week';
    case 'monthly':
      return '/month';
    case 'annual':
      return '/yr';
    default:
      return '';
  }
}

/**
 * Format a salary string preserving its own unit — "25–30 €/hour",
 * "500–750 €/day", "$190k/yr", "PHP 142,000–143,997" (no unit marker
 * in the source, so no unit is invented). Never appends "/yr" to a
 * non-annual rate. A string with MIXED units (hourly + daily) is
 * returned verbatim as stated — merging its numbers into one range
 * would fabricate a figure — and an annual figure that fails the
 * plausibility gate (e.g. "$2k/yr") returns "Not Disclosed" (see
 * rule 5). Returns "Not Disclosed" only when nothing usable was
 * parsed at all. Use this for the job-page header badge, where
 * showing the rate as stated is correct and hiding it would be wrong.
 */
export function formatSalary(input: string | ParsedSalary | null | undefined): string {
  const parsed = typeof input === 'string' || input == null ? parseSalary(input) : input;
  if (!parsed || parsed.min == null || parsed.max == null) return NOT_DISCLOSED;
  // Mixed units: show the employer's own words, never a merged range.
  if (parsed.mixedUnits) return parsed.raw;
  const suffix = unitSuffix(parsed.unit);
  if (parsed.unit === 'annual') return formatAnnualSalary(parsed);
  if (parsed.isRange) {
    // Symbol once: "€25–30/hour", "PHP 142,000–143,997".
    const sym = currencySymbol(parsed.currency);
    const minNum = Math.round(parsed.min).toLocaleString('en-US');
    const maxNum = Math.round(parsed.max).toLocaleString('en-US');
    return `${sym}${minNum}–${maxNum}${suffix}`;
  }
  return `${formatPlainAmount(parsed.min, parsed.currency)}${suffix}`;
}
