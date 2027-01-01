import { test as base, expect } from '@playwright/test';

// The site reads live plans from the real backend (see src/lib/plans-api.ts).
// Every spec gets this stub automatically so CI never calls production and the
// numbers stay deterministic whatever is priced right now.
export const PLANS_STUB = [
  {
    tier: 'starter',
    label: 'Starter',
    priceCents: 9900,
    seatLimit: 5,
    trialDays: 14,
    features: ['Required-step checklists', 'Intake, cases and e-signatures'],
  },
  {
    tier: 'growth',
    label: 'Growth',
    priceCents: 24900,
    seatLimit: 15,
    popular: true,
    trialDays: 14,
    features: ['Everything in Starter', 'Multi-location', 'Analytics and benchmarks', 'Tribute videos'],
  },
];

export const FOUNDING_OFFER_CLOSED = {
  active: false,
  cap: 25,
  open: 25,
  claimed: 0,
  endsAt: '2027-07-01T04:59:00.000Z',
  percentOff: 25,
};

export const test = base.extend<{ plansStub: void }>({
  plansStub: [
    async ({ page }, use) => {
      await page.route('**/signup/plans', (route) =>
        route.fulfill({
          contentType: 'application/json',
          headers: { 'access-control-allow-origin': '*' },
          body: JSON.stringify(PLANS_STUB),
        }),
      );
      // The Founding 25 counter (src/lib/founding-offer-api.ts) defaults to
      // closed, so specs that don't care about it never call production.
      // A spec that does registers its own page.route, which takes precedence.
      await page.route('**/signup/plans/founding-offer', (route) =>
        route.fulfill({
          contentType: 'application/json',
          headers: { 'access-control-allow-origin': '*' },
          body: JSON.stringify(FOUNDING_OFFER_CLOSED),
        }),
      );
      // Customer quotes (src/lib/testimonials-api.ts) default to none, so no spec
      // calls production. A spec's own page.route takes precedence.
      await page.route('**/testimonials/public?*', (route) =>
        route.fulfill({
          contentType: 'application/json',
          headers: { 'access-control-allow-origin': '*' },
          body: JSON.stringify({ quotes: [] }),
        }),
      );
      await use();
    },
    { auto: true },
  ],
});

export { expect };
