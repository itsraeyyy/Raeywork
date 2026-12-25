/**
 * Ads campaign proposal data and math.
 *
 * Pricing, packages, metrics, benchmarks and copy live in one place so the
 * proposal can be updated without touching the UI. All client-facing amounts
 * are in birr. The exchange rate is used only to translate the source
 * benchmarks into projected results and is never shown in the proposal.
 */

const EXCHANGE_RATE = 195;

export const CONTACT = {
  email: "itsraeyy@gmail.com",
  telegram: "https://t.me/itsraey",
  telegramHandle: "@itsraey",
  phone: "+251928406415",
  phoneDisplay: "+251 928 406 415",
  site: "https://raey.work",
} as const;

export type PackageId = "starter" | "momentum" | "spotlight" | "headline";
export type GoalId = "views" | "engagement" | "followers" | "calls";
export type MetricId = GoalId | "profile-visits";
export type PlatformId = "tiktok" | "meta";

/* -------------------------------------------------------------------------- */
/* Packages                                                                    */
/* -------------------------------------------------------------------------- */

export interface PackageDefinition {
  id: PackageId;
  name: string;
  tagline: string;
  /** What the client pays, all-inclusive. */
  priceEtb: number;
  /** Standard price before the package discount. */
  standardPriceEtb: number;
  /** Internal media spend used to project results. Never shown to the client. */
  adBudgetEtb: number;
  /** Internal service fee. Never shown to the client. */
  serviceFeeEtb: number;
}

export const PACKAGES: readonly PackageDefinition[] = [
  {
    id: "starter",
    name: "Starter",
    tagline: "Get noticed",
    priceEtb: 8000,
    standardPriceEtb: 8500,
    adBudgetEtb: 5000,
    serviceFeeEtb: 3000,
  },
  {
    id: "momentum",
    name: "Momentum",
    tagline: "Build real traction",
    priceEtb: 20000,
    standardPriceEtb: 22000,
    adBudgetEtb: 14500,
    serviceFeeEtb: 5500,
  },
  {
    id: "spotlight",
    name: "Spotlight",
    tagline: "Own the conversation",
    priceEtb: 40000,
    standardPriceEtb: 46000,
    adBudgetEtb: 30500,
    serviceFeeEtb: 9500,
  },
  {
    id: "headline",
    name: "Headline",
    tagline: "Maximum reach & attention",
    priceEtb: 70000,
    standardPriceEtb: 84000,
    adBudgetEtb: 55000,
    serviceFeeEtb: 15000,
  },
] as const;

export const DEFAULT_PACKAGE_ID: PackageId = "momentum";

export function getPackage(id: PackageId): PackageDefinition {
  return PACKAGES.find((pkg) => pkg.id === id) ?? PACKAGES[1];
}

export function getSavingsEtb(pkg: PackageDefinition): number {
  return pkg.standardPriceEtb - pkg.priceEtb;
}

export function getSavingsPct(pkg: PackageDefinition): number {
  if (pkg.standardPriceEtb <= 0) return 0;
  return Math.round((getSavingsEtb(pkg) / pkg.standardPriceEtb) * 100);
}

/* -------------------------------------------------------------------------- */
/* Focus area                                                                  */
/* -------------------------------------------------------------------------- */

export interface GoalOption {
  id: GoalId;
  label: string;
  hint: string;
  description: string;
}

export const GOAL_OPTIONS: readonly GoalOption[] = [
  {
    id: "views",
    label: "Attention",
    hint: "Views",
    description: "Put your brand in front of as many people as possible.",
  },
  {
    id: "engagement",
    label: "Engagement",
    hint: "Likes, comments & shares",
    description: "Get people reacting, commenting and sharing.",
  },
  {
    id: "followers",
    label: "Followers",
    hint: "New people following you",
    description: "Grow an audience that wants to hear more.",
  },
  {
    id: "calls",
    label: "Calls",
    hint: "Facebook & Instagram",
    description: "Turn attention into direct phone calls.",
  },
] as const;

export const DEFAULT_GOAL: GoalId = "views";

export function getGoalOption(id: GoalId): GoalOption {
  return GOAL_OPTIONS.find((option) => option.id === id) ?? GOAL_OPTIONS[0];
}

/** TikTok receives the larger share of internal spend, Meta the rest. */
export const TIKTOK_SHARE = 0.7;

/* -------------------------------------------------------------------------- */
/* Metrics (source: the two campaign estimate documents)                       */
/* -------------------------------------------------------------------------- */

export interface MetricDefinition {
  id: MetricId;
  platform: PlatformId;
  label: string;
  shortLabel: string;
  description: string;
  unit: string;
  costLabel: string;
  /** Estimated results per 1 USD of platform spend: [low, high]. */
  perDollar: readonly [number, number];
  /** Rounding used when displaying projected totals. */
  roundTo: number;
}

export const METRICS: Record<MetricId, MetricDefinition> = {
  views: {
    id: "views",
    platform: "tiktok",
    label: "Views",
    shortLabel: "Views",
    description: "Times your ad appears on screen",
    unit: "views",
    costLabel: "per view",
    perDollar: [800, 1000],
    roundTo: 100,
  },
  engagement: {
    id: "engagement",
    platform: "tiktok",
    label: "Engagements",
    shortLabel: "Engagements",
    description: "Likes, comments, shares and saves",
    unit: "engagements",
    costLabel: "per engagement",
    perDollar: [100, 300],
    roundTo: 10,
  },
  "profile-visits": {
    id: "profile-visits",
    platform: "tiktok",
    label: "Profile visits",
    shortLabel: "Profile visits",
    description: "People tapping through to your profile",
    unit: "profile visits",
    costLabel: "per profile visit",
    perDollar: [100, 200],
    roundTo: 10,
  },
  followers: {
    id: "followers",
    platform: "tiktok",
    label: "New followers",
    shortLabel: "Followers",
    description: "People choosing to follow you",
    unit: "new followers",
    costLabel: "per follower",
    perDollar: [100, 300],
    roundTo: 10,
  },
  // Meta benchmark: 7–10 calls per $7/day over 5 days, i.e. 1–10/7 per $1.
  calls: {
    id: "calls",
    platform: "meta",
    label: "Calls",
    shortLabel: "Calls",
    description: "Calls made from Facebook or Instagram",
    unit: "calls",
    costLabel: "per call",
    perDollar: [1, 10 / 7],
    roundTo: 1,
  },
};

export const METRIC_ORDER: readonly MetricId[] = [
  "views",
  "engagement",
  "profile-visits",
  "followers",
  "calls",
] as const;

export const PLATFORM_LABELS: Record<
  PlatformId,
  { shortName: string; fullName: string }
> = {
  tiktok: { shortName: "TikTok", fullName: "TikTok" },
  meta: { shortName: "Meta", fullName: "Facebook + Instagram" },
};

export interface IncludedItem {
  icon:
    | "setup"
    | "targeting"
    | "creative"
    | "tracking"
    | "management"
    | "reporting";
  title: string;
  detail: string;
}

export const INCLUDED_ITEMS: readonly IncludedItem[] = [
  {
    icon: "setup",
    title: "Full campaign setup",
    detail: "TikTok, Facebook and Instagram configured for you.",
  },
  {
    icon: "targeting",
    title: "Audience targeting",
    detail: "Putting your ads in front of the right people.",
  },
  {
    icon: "creative",
    title: "Ad copy & creative direction",
    detail: "Words and visuals built to stop the scroll.",
  },
  {
    icon: "tracking",
    title: "Tracking & measurement",
    detail: "Calls and conversions measured properly.",
  },
  {
    icon: "management",
    title: "Daily management",
    detail: "Monitoring, optimizing and pacing the campaign.",
  },
  {
    icon: "reporting",
    title: "Final report",
    detail: "A clear summary of what your campaign delivered.",
  },
] as const;

export const NEXT_STEPS = [
  {
    title: "Pick your package",
    detail: "Choose the plan that fits and reply by email or Telegram.",
  },
  {
    title: "Send your assets",
    detail: "Share account access and any photos or videos you want to use.",
  },
  {
    title: "I launch & manage",
    detail: "Your campaign goes live and is optimized every day.",
  },
  {
    title: "You get the report",
    detail: "See exactly what your campaign delivered.",
  },
] as const;

/* -------------------------------------------------------------------------- */
/* State & URL serialization                                                   */
/* -------------------------------------------------------------------------- */

export interface ProposalState {
  packageId: PackageId;
  goal: GoalId;
  clientName: string;
}

export function getDefaultState(): ProposalState {
  return {
    packageId: DEFAULT_PACKAGE_ID,
    goal: DEFAULT_GOAL,
    clientName: "",
  };
}

export function parseProposalState(params: {
  get(name: string): string | null;
}): ProposalState {
  const defaults = getDefaultState();

  const packageParam = params.get("p");
  const packageId = PACKAGES.some((pkg) => pkg.id === packageParam)
    ? (packageParam as PackageId)
    : defaults.packageId;

  const goalParam = params.get("g");
  const goal = GOAL_OPTIONS.some((option) => option.id === goalParam)
    ? (goalParam as GoalId)
    : defaults.goal;

  const rawName = params.get("c") ?? "";
  const clientName = rawName
    .replace(/[\u0000-\u001f\u007f]/g, "")
    .slice(0, 60);

  return { packageId, goal, clientName };
}

export function buildProposalSearchParams(
  state: ProposalState
): URLSearchParams {
  const params = new URLSearchParams();
  params.set("p", state.packageId);
  params.set("g", state.goal);
  const name = state.clientName.trim();
  if (name) params.set("c", name);
  return params;
}

export function buildShareUrl(
  state: ProposalState,
  origin: string = CONTACT.site
): string {
  const query = buildProposalSearchParams(state).toString();
  return `${origin.replace(/\/$/, "")}/proposal${query ? `?${query}` : ""}`;
}

/* -------------------------------------------------------------------------- */
/* Calculation                                                                 */
/* -------------------------------------------------------------------------- */

export interface Allocation {
  etb: number;
  usd: number;
}

export interface ProjectionRow {
  metric: MetricDefinition;
  budgetEtb: number;
  low: number;
  high: number;
  costLowEtb: number;
  costHighEtb: number;
  isPrimary: boolean;
}

export interface ProposalCalc {
  pkg: PackageDefinition;
  goal: GoalId;
  goalOption: GoalOption;
  allocations: Record<PlatformId, Allocation>;
  savingsEtb: number;
  savingsPct: number;
  totalEtb: number;
  rows: ProjectionRow[];
  primaryRow: ProjectionRow;
}

function roundToNearest(value: number, step: number): number {
  if (!Number.isFinite(value) || value <= 0) return 0;
  return Math.round(value / step) * step;
}

export function calculateProposal(state: ProposalState): ProposalCalc {
  const pkg = getPackage(state.packageId);
  const goalOption = getGoalOption(state.goal);

  const tiktokEtb = Math.round(pkg.adBudgetEtb * TIKTOK_SHARE);
  const metaEtb = pkg.adBudgetEtb - tiktokEtb;

  const allocations: Record<PlatformId, Allocation> = {
    tiktok: { etb: tiktokEtb, usd: tiktokEtb / EXCHANGE_RATE },
    meta: { etb: metaEtb, usd: metaEtb / EXCHANGE_RATE },
  };

  const rows: ProjectionRow[] = METRIC_ORDER.map((metricId) => {
    const metric = METRICS[metricId];
    const allocation = allocations[metric.platform];
    return {
      metric,
      budgetEtb: allocation.etb,
      low: roundToNearest(
        allocation.usd * metric.perDollar[0],
        metric.roundTo
      ),
      high: roundToNearest(
        allocation.usd * metric.perDollar[1],
        metric.roundTo
      ),
      // Cost per result is the inverse of the per-dollar result range.
      costLowEtb: EXCHANGE_RATE / metric.perDollar[1],
      costHighEtb: EXCHANGE_RATE / metric.perDollar[0],
      isPrimary: metricId === state.goal,
    };
  });

  const primaryRow =
    rows.find((row) => row.isPrimary) ?? rows[0];

  return {
    pkg,
    goal: state.goal,
    goalOption,
    allocations,
    savingsEtb: getSavingsEtb(pkg),
    savingsPct: getSavingsPct(pkg),
    totalEtb: pkg.priceEtb,
    rows,
    primaryRow,
  };
}

export function getRow(
  calc: ProposalCalc,
  metricId: MetricId
): ProjectionRow {
  return (
    calc.rows.find((row) => row.metric.id === metricId) ?? calc.rows[0]
  );
}

/* -------------------------------------------------------------------------- */
/* Formatting                                                                  */
/* -------------------------------------------------------------------------- */

const integerFormatter = new Intl.NumberFormat("en-US", {
  maximumFractionDigits: 0,
});

const compactFormatter = new Intl.NumberFormat("en-US", {
  notation: "compact",
  maximumFractionDigits: 1,
});

const birrAmountFormatter = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const birrAmountOneDecimalFormatter = new Intl.NumberFormat("en-US", {
  maximumFractionDigits: 1,
});

export function formatInt(value: number): string {
  return integerFormatter.format(Number.isFinite(value) ? value : 0);
}

/** "25,000 ETB" */
export function formatEtb(value: number): string {
  return `${formatInt(Math.round(value))} ETB`;
}

/** "14.4K" for large values, "850" for small ones. */
export function formatCompact(value: number): string {
  if (!Number.isFinite(value)) return "0";
  if (Math.abs(value) >= 1000) return compactFormatter.format(value);
  return formatInt(value);
}

/** Full estimate range with commas: "41,600–52,100" */
export function formatEstimate(row: ProjectionRow): string {
  if (row.high <= 0) return "—";
  if (row.low <= 0) return `< ${formatInt(row.high)}`;
  if (row.low === row.high) return formatInt(row.low);
  return `${formatInt(row.low)}–${formatInt(row.high)}`;
}

/** Compact estimate range for cards and headline numbers: "41.6K–52.1K" */
export function formatEstimateCompact(row: ProjectionRow): string {
  if (row.high <= 0) return "—";
  if (row.low <= 0) return `< ${formatCompact(row.high)}`;
  if (row.low === row.high) return formatCompact(row.low);
  return `${formatCompact(row.low)}–${formatCompact(row.high)}`;
}

/** Birr amount with sensible precision for a cost-per-result figure. */
export function formatBirrAmount(value: number): string {
  if (!Number.isFinite(value) || value <= 0) return "0";
  if (value >= 100) return formatInt(Math.round(value));
  if (value >= 10) return birrAmountOneDecimalFormatter.format(value);
  return birrAmountFormatter.format(value);
}

/** "0.2–0.24" (caller appends "ETB per view") */
export function formatBirrRange(low: number, high: number): string {
  const lowText = formatBirrAmount(low);
  const highText = formatBirrAmount(high);
  if (lowText === highText) return lowText;
  return `${lowText}–${highText}`;
}

/* -------------------------------------------------------------------------- */
/* Copy                                                                        */
/* -------------------------------------------------------------------------- */

export function buildPlanNarrative(
  state: ProposalState,
  calc: ProposalCalc
): string {
  const pkg = calc.pkg;
  const name = state.clientName.trim();
  const subject = name || "your brand";

  const focusLine: Record<GoalId, string> = {
    views:
      "The focus is attention: maximum views, with engagement and followers building alongside.",
    engagement:
      "The focus is engagement: likes, comments, shares and saves that keep people talking.",
    followers:
      "The focus is a bigger audience: new followers who want to hear what comes next.",
    calls:
      "The focus is calls: people reaching out directly from Facebook and Instagram.",
  };

  return `The ${pkg.name} package puts ${subject} in front of new people on TikTok, Facebook and Instagram. ${focusLine[calc.goal]} Everything from setup to daily management and reporting is handled for you.`;
}

export function buildProposalSummary(
  state: ProposalState,
  calc: ProposalCalc,
  url: string
): string {
  const lines: string[] = [];
  const pkg = calc.pkg;
  const name = state.clientName.trim();

  lines.push("CAMPAIGN PROPOSAL");
  lines.push("Prepared by Raey Tesfaye · raey.work");
  if (name) lines.push(`Prepared for: ${name}`);
  lines.push("");

  lines.push(
    `Package: ${pkg.name} — ${formatEtb(pkg.priceEtb)} (one-time, all-inclusive)`
  );
  lines.push(
    `Standard price: ${formatEtb(pkg.standardPriceEtb)} · You save ${formatEtb(calc.savingsEtb)} (${calc.savingsPct}% off)`
  );
  lines.push(
    `Focus: ${calc.goalOption.label} (${calc.primaryRow.metric.label.toLowerCase()})`
  );
  lines.push("Channels: TikTok, Facebook and Instagram — fully managed");
  lines.push("");

  lines.push("Projected results (estimates, not guarantees)");
  for (const row of calc.rows) {
    lines.push(
      `- ${row.metric.label}: ${formatEstimate(row)} ${row.metric.unit} · ${formatBirrRange(row.costLowEtb, row.costHighEtb)} ETB ${row.metric.costLabel}`
    );
  }
  lines.push("- Link clicks: custom estimate on request");
  lines.push("");

  lines.push("What's included");
  for (const item of INCLUDED_ITEMS) {
    lines.push(`- ${item.title}: ${item.detail}`);
  }
  lines.push("");

  lines.push("Investment");
  lines.push(`- Standard price: ${formatEtb(pkg.standardPriceEtb)}`);
  lines.push(
    `- Package discount (${calc.savingsPct}%): −${formatEtb(calc.savingsEtb)}`
  );
  lines.push(`- Total: ${formatEtb(pkg.priceEtb)} — one-time, all-inclusive`);
  lines.push("");

  lines.push("Next steps");
  NEXT_STEPS.forEach((step, index) => {
    lines.push(`${index + 1}. ${step.title}: ${step.detail}`);
  });
  lines.push("");

  lines.push(`View the live plan: ${url}`);
  lines.push(
    `Questions or approval: ${CONTACT.email} · Telegram ${CONTACT.telegramHandle} · ${CONTACT.phoneDisplay}`
  );

  return lines.join("\n");
}

export function buildApprovalMailto(
  state: ProposalState,
  calc: ProposalCalc,
  summary: string
): string {
  const subject = `Campaign proposal approved — ${calc.pkg.name} (${formatEtb(calc.pkg.priceEtb)})`;
  const intro = "Hi Raey,\n\nI'd like to move forward with this campaign plan.\n\n";
  const outro = "\n\nLet me know the next steps.\n";
  return `mailto:${CONTACT.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(intro + summary + outro)}`;
}
