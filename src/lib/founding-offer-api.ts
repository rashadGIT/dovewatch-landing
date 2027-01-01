// The live Founding 25 counter (backend GET /signup/plans/founding-offer,
// Law 16). Public, no tenant data, cached 60 s by the API. Same pattern as
// plans-api.ts: one shared request per page, a failure is not kept.
const API_ORIGIN = process.env.NEXT_PUBLIC_API_ORIGIN ?? 'https://api.dovewatch.com';

export interface FoundingOffer {
  active: boolean;
  cap: number;
  open: number;
  claimed: number;
  /** ISO time the offer ends (2027-06-30, 11:59 pm Central). */
  endsAt: string;
  /** Null when the Stripe coupon isn't set up; the offer is inactive then. */
  percentOff: number | null;
}

/**
 * Below this many claimed spots the band says "Limited to the first N homes"
 * rather than a count (Law 16 decision 5).
 */
export const COUNT_SHOWN_FROM_CLAIMED = 5;

/** The only discount the band may advertise (Law 16 decision 1). */
export const FOUNDING_PERCENT = 25;

function isFoundingOffer(value: unknown): value is FoundingOffer {
  if (!value || typeof value !== 'object') return false;
  const v = value as Record<string, unknown>;
  const isCount = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n);
  return (
    typeof v.active === 'boolean' &&
    isCount(v.cap) &&
    Number.isInteger(v.cap) &&
    isCount(v.open) &&
    isCount(v.claimed) &&
    v.open >= 0 &&
    v.open <= v.cap &&
    typeof v.endsAt === 'string' &&
    (v.percentOff === null || typeof v.percentOff === 'number')
  );
}

/**
 * True only when the offer should be shown: active, a real percentage, a spot
 * open and the deadline still ahead. Anything else renders nothing.
 */
export function isOfferShowable(offer: FoundingOffer, now: Date = new Date()): boolean {
  const endsAt = Date.parse(offer.endsAt);
  return (
    offer.active &&
    offer.percentOff === FOUNDING_PERCENT &&
    offer.cap > 0 &&
    offer.open > 0 &&
    !Number.isNaN(endsAt) &&
    endsAt > now.getTime()
  );
}

/** "Limited to the first 25 homes" until 5 are claimed, then "N of 25 spots open". */
export function spotsLine(offer: FoundingOffer): string {
  if (offer.claimed < COUNT_SHOWN_FROM_CLAIMED) {
    return `Limited to the first ${offer.cap} homes`;
  }
  return `${offer.open} of ${offer.cap} spots open`;
}

/** The deadline as a plain date in Central time, e.g. "June 30, 2027". */
export function formatOfferEnd(endsAt: string): string {
  return new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Chicago',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(new Date(endsAt));
}

let offerPromise: Promise<FoundingOffer> | null = null;

export function resetFoundingOfferCache(): void {
  offerPromise = null;
}

async function fetchFoundingOffer(): Promise<FoundingOffer> {
  const res = await fetch(`${API_ORIGIN}/signup/plans/founding-offer`);
  if (!res.ok) {
    throw new Error(`Failed to load founding offer: ${res.status}`);
  }
  const body: unknown = await res.json();
  if (!isFoundingOffer(body)) {
    throw new Error('Unexpected founding offer response');
  }
  return body;
}

export function getFoundingOffer(): Promise<FoundingOffer> {
  if (!offerPromise) {
    const request = fetchFoundingOffer();
    offerPromise = request;
    request.catch(() => {
      if (offerPromise === request) offerPromise = null;
    });
  }
  return offerPromise;
}
