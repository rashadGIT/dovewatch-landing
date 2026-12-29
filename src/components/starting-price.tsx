'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  DEFAULT_TRIAL_DAYS,
  formatPrice,
  getPlans,
  startingPriceCents,
  trialDaysOf,
} from '@/lib/plans-api';

export interface PlanSummary {
  loading: boolean;
  /** Lowest monthly price in cents; null while loading, on error or with no plans. */
  startingCents: number | null;
  trialDays: number;
  /** The API answered with no plans: nothing is on sale, so say nothing. */
  noPlans: boolean;
}

// Shares one request with every other caller on the page (see getPlans).
// Never invents a price: on error or no plans the price stays null.
export function usePlanSummary(): PlanSummary {
  const [summary, setSummary] = useState<PlanSummary>({
    loading: true,
    startingCents: null,
    trialDays: DEFAULT_TRIAL_DAYS,
    noPlans: false,
  });

  useEffect(() => {
    let active = true;
    getPlans()
      .then((plans) => {
        if (active)
          setSummary({
            loading: false,
            startingCents: startingPriceCents(plans),
            trialDays: trialDaysOf(plans),
            noPlans: plans.length === 0,
          });
      })
      .catch(() => {
        if (active)
          setSummary({
            loading: false,
            startingCents: null,
            trialDays: DEFAULT_TRIAL_DAYS,
            noPlans: false,
          });
      });
    return () => {
      active = false;
    };
  }, []);

  return summary;
}

// The two honest lines that sit beside every trial button. The card
// requirement is stated here, not hidden in the terms.
export function StartingPrice() {
  const { loading, startingCents, trialDays, noPlans } = usePlanSummary();

  if (loading) {
    // Reserves the wrapped height (4 lines on a phone, 2 from sm up) so the
    // page doesn't jump when the price arrives.
    return (
      <div
        data-testid="starting-price-loading"
        aria-hidden="true"
        className="min-h-20 w-full max-w-md animate-pulse rounded-md bg-secondary/60 sm:min-h-11"
      />
    );
  }

  if (noPlans) return null;

  return (
    <div className="max-w-xl text-sm leading-5 text-foreground/80" data-testid="starting-price">
      <p>
        {startingCents !== null && (
          <>
            From{' '}
            <Link href="/pricing" className="font-semibold whitespace-nowrap text-foreground underline underline-offset-2">
              {formatPrice(startingCents)} a month
            </Link>{' '}
            &middot;{' '}
          </>
        )}
        {trialDays} days free &middot; No setup fee
      </p>
      <p className="mt-1">
        We ask for a card to start. Cancel within the {trialDays} days and you pay nothing.
      </p>
    </div>
  );
}
