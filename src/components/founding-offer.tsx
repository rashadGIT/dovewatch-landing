'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Award } from 'lucide-react';
import {
  formatOfferEnd,
  getFoundingOffer,
  isOfferShowable,
  spotsLine,
  type FoundingOffer as FoundingOfferData,
} from '@/lib/founding-offer-api';
import { usePlanSummary } from '@/components/starting-price';
import { trackEvent } from '@/lib/analytics';
import { signupsClosed } from '@/lib/signups';

interface FoundingOfferProps {
  /** Where on the site this sits; sent with the analytics events. */
  placement: string;
  className?: string;
}

// The Founding 25 band (Law 16). Renders nothing while loading, when the
// offer is closed or full, and when the request fails, so a broken API never
// shows a stale or invented offer. The copy is legally reviewed: no urgency
// words, a plain end date, and the card disclosure next to the discount.
export function FoundingOffer(props: FoundingOfferProps) {
  // Nothing to claim once signups are closed.
  return signupsClosed() ? null : <FoundingOfferBand {...props} />;
}

function FoundingOfferBand({ placement, className = '' }: FoundingOfferProps) {
  const [offer, setOffer] = useState<FoundingOfferData | null>(null);
  const { loading: planLoading, trialDays } = usePlanSummary();

  useEffect(() => {
    let active = true;
    getFoundingOffer()
      .then((data) => {
        if (active && isOfferShowable(data)) setOffer(data);
      })
      .catch(() => {
        // Hidden on failure; nothing to show.
      });
    return () => {
      active = false;
    };
  }, []);

  // Waits for the plan summary too, so the trial length is never briefly wrong.
  const visible = offer !== null && !planLoading;

  useEffect(() => {
    if (visible && offer) trackEvent('founding_offer_view', { placement, open: offer.open });
  }, [visible, offer, placement]);

  if (!visible || !offer) return null;

  return (
    <aside
      aria-labelledby={`founding-offer-${placement}`}
      data-testid="founding-offer"
      className={`mx-auto flex w-full max-w-3xl flex-col gap-3 rounded-xl border border-primary/30 bg-primary/5 p-5 text-left sm:flex-row sm:items-start sm:gap-4 ${className}`}
    >
      <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
        <Award className="h-5 w-5" aria-hidden="true" />
      </span>
      <div className="min-w-0 space-y-1.5">
        <p id={`founding-offer-${placement}`} className="font-semibold text-foreground">
          Founding homes: {offer.percentOff}% off your plan for as long as your subscription stays
          active.
        </p>
        <p role="status" className="text-sm font-medium text-foreground">
          {spotsLine(offer)} &middot; offer ends{' '}
          <span className="whitespace-nowrap">{formatOfferEnd(offer.endsAt)}</span>.
        </p>
        <p className="text-sm text-muted-foreground">
          After your {trialDays}-day free trial &middot; card required &middot; if a founding spot is
          still open when your trial starts.
        </p>
        <Link
          href="/terms#founding-discount"
          className="inline-flex min-h-11 items-center text-sm font-medium text-primary underline underline-offset-2 hover:no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          onClick={() => trackEvent('founding_offer_click', { placement, target: 'terms' })}
        >
          Founding discount terms
        </Link>
      </div>
    </aside>
  );
}
