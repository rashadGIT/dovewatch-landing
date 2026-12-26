// Who owns DoveWatch (Law 20). Every public ownership claim on this site comes
// from here, so there is one place to change if the facts change.
//
// These are statements of fact, and the law treats them that way: they must be
// literally true on the day they are shown. Before signing any term sheet, LOI,
// SAFE, convertible note, equity or option grant, or co-founder deal, change or
// remove these first. The trigger list and the proof file are in the docs repo,
// docs/legal/law20-independence-substantiation.md. The same short claim is
// repeated on the app's signup plan page (frontend src/app/signup/plan/page.tsx).
//
// Copy rules (checked by src/__tests__/ownership-copy-guard.test.ts): say "outside
// investors", never a bare "no investors"; no "only", "100%", "never", "forever";
// no competitor names; not "software" (docs/16 §8).

/** The legal entity that builds and owns DoveWatch. */
export const COMPANY_LEGAL_NAME = 'AutoMagicLy LLC';

/** The founder as shown on the About page (first name only, owner's choice). */
export const FOUNDER_DISPLAY = 'Rashad';

/** The About page lead. */
export const TAGLINE = 'An independent company, built for independent funeral homes.';

/** The full claim, About page only. */
export const OWNERSHIP_CLAIM =
  'DoveWatch is built and owned by AutoMagicLy LLC, a Texas company owned by its founder, Rashad. We have no outside investors — no insurance company, casket maker, funeral home group or private equity firm.';

/**
 * The short claim, for the home page, the Why page and the app's signup page.
 * No "Texas" here: those pages make no Texas claims at all (Law 4/41), so
 * "Built in Texas" lives on the About page only.
 */
export const OWNERSHIP_SHORT = 'Founder-owned, with no outside investors.';

/** What DoveWatch doesn't sell (true: the Terms say "We do not sell Customer Data"). */
export const WHAT_WE_DONT_SELL =
  "We don't sell insurance, caskets or preneed contracts, and we don't sell your data.";

/** The day the ownership facts above were last checked. Refresh every quarter. */
export const OWNERSHIP_CONFIRMED_ON = '2026-12-25';

/** OWNERSHIP_CONFIRMED_ON as "December 25, 2026", in a fixed time zone. */
export function formatConfirmedOn(iso: string = OWNERSHIP_CONFIRMED_ON): string {
  const [year, month, day] = iso.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day)).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

// ── Change-of-ownership promise (Terms "If our ownership changes", About page
// summary). Both read these numbers, and a test checks they match. Counsel
// reviews them before this ships; change them only with counsel.

/** Written notice before a Change of Ownership takes effect, in days. */
export const NOTICE_DAYS = 60;

/** Latest notice after a change we don't control (death, court order…), in days. */
export const LATE_NOTICE_DAYS = 10;

/** How long a customer has to cancel with a refund after the change, in days. */
export const CANCEL_WINDOW_DAYS = 90;

/**
 * The fixed date that defines "Owner-Founder" in the Terms: the individual who
 * was the sole member of AutoMagicLy LLC on this day. It must never move, so it
 * is not LAST_UPDATED (which changes with every edit); a test pins it.
 */
export const OWNER_FOUNDER_AS_OF = '2026-12-25';
