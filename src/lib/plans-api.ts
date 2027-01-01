// Fetches the same live plan catalog app.dovewatch.com/signup/plan renders
// (backend/src/modules/signup, GET /signup/plans) — so this site's pricing
// page shows real numbers instead of a static copy that drifts. Overridable
// via NEXT_PUBLIC_API_ORIGIN for local dev (see .env.example).
const API_ORIGIN = process.env.NEXT_PUBLIC_API_ORIGIN ?? 'https://api.dovewatch.com';

export interface PlanCatalogEntry {
  tier: 'starter' | 'growth';
  label: string;
  priceCents: number;
  seatLimit: number;
  popular?: boolean;
  /** What the plan includes. Optional: an older API leaves it out. */
  features?: string[];
  /** Length of the standard free trial. Optional: an older API leaves it out. */
  trialDays?: number;
}

/** Used whenever the API doesn't say (older API, or the request failed). */
export const DEFAULT_TRIAL_DAYS = 14;

export function formatPrice(cents: number): string {
  return `$${Math.round(cents / 100).toLocaleString('en-US')}`;
}

/** The lowest monthly price, or null when there are no plans to show. */
export function startingPriceCents(plans: PlanCatalogEntry[]): number | null {
  if (plans.length === 0) return null;
  return Math.min(...plans.map((plan) => plan.priceCents));
}

export function trialDaysOf(plans: PlanCatalogEntry[]): number {
  return plans[0]?.trialDays ?? DEFAULT_TRIAL_DAYS;
}

// One request is shared by everything on a page (hero, end band, pricing).
// A failure is not kept, so the next caller tries again.
let plansPromise: Promise<PlanCatalogEntry[]> | null = null;

export function resetPlansCache(): void {
  plansPromise = null;
}

async function fetchPlans(): Promise<PlanCatalogEntry[]> {
  const res = await fetch(`${API_ORIGIN}/signup/plans`);
  if (!res.ok) {
    throw new Error(`Failed to load plans: ${res.status}`);
  }
  // Signups closed (Law 29) means no plans; anything that isn't a list counts as that.
  const body: unknown = await res.json();
  return Array.isArray(body) ? (body as PlanCatalogEntry[]) : [];
}

export function getPlans(): Promise<PlanCatalogEntry[]> {
  if (!plansPromise) {
    const request = fetchPlans();
    plansPromise = request;
    request.catch(() => {
      if (plansPromise === request) plansPromise = null;
    });
  }
  return plansPromise;
}
