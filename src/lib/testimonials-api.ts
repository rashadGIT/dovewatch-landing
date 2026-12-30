// Real customer quotes (backend GET /testimonials/public, Law 43). Public, no
// ids, cached 60 s by the API. Same pattern as founding-offer-api.ts: one
// shared request per placement, a failure is not kept. Fetched in the browser
// only, never at build time, so a withdrawn quote can't stay in the static
// export.
import { DISCLOSURE_LINES, FEATURE_PHRASES, RELATIONSHIP_PHRASES } from '@/lib/testimonials-copy';

const API_ORIGIN = process.env.NEXT_PUBLIC_API_ORIGIN ?? 'https://api.dovewatch.com';

export type TestimonialPlacement = 'home' | 'pricing' | 'why' | 'tour';
export type TestimonialAttribution = 'title_state' | 'name_title_state' | 'full';
export type FamilyFeature = 'portal' | 'esign' | 'updates' | 'forms';
export type FamilyRelationship =
  | 'daughter' | 'son' | 'wife' | 'husband' | 'partner' | 'mother' | 'father'
  | 'sister' | 'brother' | 'granddaughter' | 'grandson' | 'aunt' | 'uncle'
  | 'niece' | 'nephew' | 'family_friend' | 'relative';
export type DisclosureCode =
  | 'founding' | 'promo' | 'referral_trial' | 'referral_reward' | 'discount'
  | 'insider_employee' | 'insider_family' | 'insider_friend_or_advisor';

export interface PublicQuote {
  text: string;
  credit:
    | {
        kind: 'director';
        attribution: TestimonialAttribution;
        name: string | null;
        title: string;
        home: string | null;
        city: string | null;
        state: string;
      }
    | {
        kind: 'family';
        nameOrInitial: string;
        relationship: FamilyRelationship;
        state: string;
        feature: FamilyFeature;
      };
  disclosures: DisclosureCode[];
}

/** A placement shows nothing until it has this many quotes. */
export const MINIMUM_QUOTES: Record<TestimonialPlacement, number> = {
  home: 3,
  pricing: 1,
  why: 1,
  tour: 1,
};

const ATTRIBUTIONS: readonly string[] = ['title_state', 'name_title_state', 'full'];

const isText = (v: unknown): v is string => typeof v === 'string' && v.trim().length > 0;
const isTextOrNull = (v: unknown): boolean => v === null || typeof v === 'string';
const isKeyOf = (table: object, v: unknown): boolean =>
  typeof v === 'string' && Object.prototype.hasOwnProperty.call(table, v);

function isCredit(value: unknown): boolean {
  if (!value || typeof value !== 'object') return false;
  const c = value as Record<string, unknown>;
  if (!isText(c.state)) return false;
  if (c.kind === 'family') {
    return (
      isText(c.nameOrInitial) &&
      isKeyOf(RELATIONSHIP_PHRASES, c.relationship) &&
      isKeyOf(FEATURE_PHRASES, c.feature)
    );
  }
  return (
    c.kind === 'director' &&
    ATTRIBUTIONS.includes(c.attribution as string) &&
    isTextOrNull(c.name) &&
    isText(c.title) &&
    isTextOrNull(c.home) &&
    isTextOrNull(c.city) &&
    // A level that promises a name (and a home) must carry it.
    (c.attribution === 'title_state' || isText(c.name)) &&
    (c.attribution !== 'full' || isText(c.home))
  );
}

// An unknown disclosure code fails the whole response: showing the quote
// without its note would hide a material connection.
function isQuote(value: unknown): value is PublicQuote {
  if (!value || typeof value !== 'object') return false;
  const q = value as Record<string, unknown>;
  if (!isText(q.text) || !isCredit(q.credit) || !Array.isArray(q.disclosures)) return false;
  const codes: unknown[] = q.disclosures;
  // Families get nothing, so their quotes carry no connection notes.
  if ((q.credit as PublicQuote['credit']).kind === 'family' && codes.length > 0) return false;
  return (
    codes.every((code) => isKeyOf(DISCLOSURE_LINES, code)) && new Set(codes).size === codes.length
  );
}

function isFeed(value: unknown): value is { quotes: PublicQuote[] } {
  if (!value || typeof value !== 'object') return false;
  const { quotes } = value as Record<string, unknown>;
  return Array.isArray(quotes) && quotes.every(isQuote);
}

/** How long a shared response is reused, matching the API's 60 s cache. */
const SHARED_FOR_MS = 60_000;

const requests = new Map<TestimonialPlacement, { promise: Promise<PublicQuote[]>; at: number }>();

export function resetTestimonialsCache(): void {
  requests.clear();
}

async function fetchTestimonials(placement: TestimonialPlacement): Promise<PublicQuote[]> {
  const res = await fetch(`${API_ORIGIN}/testimonials/public?placement=${placement}`);
  if (!res.ok) {
    throw new Error(`Failed to load testimonials: ${res.status}`);
  }
  const body: unknown = await res.json();
  if (!isFeed(body)) {
    throw new Error('Unexpected testimonials response');
  }
  return body.quotes;
}

export function getTestimonials(placement: TestimonialPlacement): Promise<PublicQuote[]> {
  const shared = requests.get(placement);
  // A long-open tab asks again, so a withdrawn quote drops out on navigation.
  if (shared && Date.now() - shared.at < SHARED_FOR_MS) return shared.promise;
  const promise = fetchTestimonials(placement);
  requests.set(placement, { promise, at: Date.now() });
  promise.catch(() => {
    if (requests.get(placement)?.promise === promise) requests.delete(placement);
  });
  return promise;
}
