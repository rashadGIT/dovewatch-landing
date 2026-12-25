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
      await use();
    },
    { auto: true },
  ],
});

export { expect };
