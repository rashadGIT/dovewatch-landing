'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { Check } from 'lucide-react';
import { ButtonLink } from '@/components/ui/button';
import { appLinks } from '@/lib/app-links';
import { formatPrice, getPlans, type PlanCatalogEntry } from '@/lib/plans-api';
import { usePlanSummary } from '@/components/starting-price';
import { SignupsClosedNotice } from '@/components/signups-closed';
import { signupsClosed } from '@/lib/signups';
import { trackEvent } from '@/lib/analytics';
import { TRIAL_RECORDS_LINE } from '@/lib/records-copy';

// The honest terms, right under the heading: the length comes from the API.
export function PricingTrialNote() {
  return signupsClosed() ? null : <TrialNote />;
}

function TrialNote() {
  const { loading, trialDays, noPlans } = usePlanSummary();
  if (noPlans) return null;
  return (
    <p className="mx-auto mt-4 min-h-16 max-w-xl text-sm font-medium text-foreground sm:min-h-10">
      {!loading &&
        `Starter and Growth both start with a ${trialDays}-day free trial. We'll ask for a card to start; you won't be charged until the trial ends.`}
    </p>
  );
}

function FeatureLine({ children }: { children: ReactNode }) {
  return (
    <li className="flex items-center gap-2">
      <Check className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
      {children}
    </li>
  );
}

// Mirrors frontend/src/app/signup/plan/page.tsx's card layout, fetching the
// same live GET /signup/plans data — so this site's pricing page shows real,
// current tiers instead of a static copy that drifts out of sync.
export function PricingPlans() {
  return signupsClosed() ? <SignupsClosedNotice className="mt-10" /> : <PlanCards />;
}

function PlanCards() {
  const [plans, setPlans] = useState<PlanCatalogEntry[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    getPlans()
      .then(setPlans)
      .catch(() => setFailed(true));
  }, []);

  if (failed) {
    return (
      <div className="mt-10 text-center">
        <p className="text-sm text-muted-foreground">
          Plans are taking a moment to load.
        </p>
        <ButtonLink href={appLinks.pricing} className="mt-4 min-h-11" external>
          See plans &amp; pricing
        </ButtonLink>
      </div>
    );
  }

  if (!plans) {
    return (
      <div className="mt-10 grid gap-4 sm:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-64 animate-pulse rounded-2xl bg-secondary" />
        ))}
      </div>
    );
  }

  // No plans on sale: no cards at all, Enterprise included.
  if (plans.length === 0) return null;

  return (
    <div className="mt-10 grid gap-4 sm:grid-cols-3">
      {plans.map((plan) => (
        <div
          key={plan.tier}
          className={`relative flex flex-col rounded-2xl border bg-card p-6 ${
            plan.popular ? 'border-2 border-primary shadow-sm' : 'border-border'
          }`}
        >
          {plan.popular && (
            <span className="absolute -top-3 left-6 rounded-full bg-primary px-2.5 py-0.5 text-xs font-medium text-primary-foreground">
              Most popular
            </span>
          )}
          <h2 className="text-lg font-semibold text-foreground">{plan.label}</h2>
          <p className="mt-1 text-3xl font-semibold text-foreground">
            {formatPrice(plan.priceCents)}
            <span className="text-sm font-normal text-muted-foreground">/month</span>
          </p>
          <p className="mt-2 flex-1 text-sm text-muted-foreground">
            {plan.tier === 'starter'
              ? 'For a single location just getting started'
              : 'For homes running one or two locations'}
          </p>
          <ul className="mt-3 space-y-1.5 text-sm text-foreground">
            <FeatureLine>Up to {plan.seatLimit} seats</FeatureLine>
            <FeatureLine>Unlimited cases</FeatureLine>
            {plan.features?.map((feature) => (
              <FeatureLine key={feature}>{feature}</FeatureLine>
            ))}
          </ul>
          <ButtonLink
            href={appLinks.planSignup(plan.tier)}
            className="mt-5 min-h-11"
            onClick={() => {
              trackEvent('plan_select_click', { tier: plan.tier });
              trackEvent('trial_start_click', { placement: 'pricing_card', tier: plan.tier });
            }}
          >
            Start free trial
            <span className="sr-only"> on {plan.label}</span>
          </ButtonLink>
          <p data-testid="trial-records-line" className="mt-2 text-xs leading-5 text-muted-foreground">
            {TRIAL_RECORDS_LINE}
          </p>
        </div>
      ))}

      <div className="relative flex flex-col rounded-2xl border border-border bg-card p-6">
        <h2 className="text-lg font-semibold text-foreground">Enterprise</h2>
        <p className="mt-1 text-3xl font-semibold text-foreground">Custom pricing</p>
        <p className="mt-2 flex-1 text-sm text-muted-foreground">
          For funeral homes with 3+ locations
        </p>
        <ul className="mt-3 space-y-1.5 text-sm text-foreground">
          <FeatureLine>Unlimited seats</FeatureLine>
          <FeatureLine>Unlimited cases</FeatureLine>
          <FeatureLine>Dedicated onboarding</FeatureLine>
          <FeatureLine>Priority support</FeatureLine>
        </ul>
        <ButtonLink href="/contact" variant="outline" className="mt-5 min-h-11">
          Contact Sales
        </ButtonLink>
        {/* Same height as the records line under the trial buttons, so all three buttons line up side by side. */}
        <p aria-hidden="true" className="invisible mt-2 hidden text-xs leading-5 sm:block">
          {TRIAL_RECORDS_LINE}
        </p>
      </div>
    </div>
  );
}
