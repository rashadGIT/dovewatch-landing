'use client';

import Link from 'next/link';
import { ButtonLink } from '@/components/ui/button';
import { StartingPrice, usePlanSummary } from '@/components/starting-price';
import { SignupsClosedNotice } from '@/components/signups-closed';
import { appLinks } from '@/lib/app-links';
import { trackEvent } from '@/lib/analytics';
import { signupsClosed } from '@/lib/signups';
import { TRIAL_RECORDS_LINE } from '@/lib/records-copy';
import { SWITCHING_CONTACT_PATH, SWITCHING_TALK_CTA } from '@/lib/switching-copy';

interface TrialCtaProps {
  /** Where on the site this sits; sent with the click events. */
  placement: string;
  /** Adds a quiet "or take the 2-minute tour" link last. */
  tourLink?: boolean;
  /** On /switching, talking about the move comes first and the trial second. */
  lead?: 'switching';
  /** For a page that already shows the full "Your records stay yours" card. */
  hideRecordsLine?: boolean;
}

// The one ask, repeated everywhere: start the trial, or get a walkthrough.
// Buttons stack full-width on a phone and keep a 44px target.
export function TrialCta(props: TrialCtaProps) {
  // A closed build asks for nothing, so it doesn't fetch the plans either.
  if (signupsClosed()) {
    return (
      <div data-placement={props.placement}>
        <SignupsClosedNotice />
      </div>
    );
  }
  return <TrialAsk {...props} />;
}

function TrialAsk({ placement, tourLink = false, lead, hideRecordsLine = false }: TrialCtaProps) {
  // No plans on sale means no card line below, so no trial or walkthrough
  // button either. Talking about a move doesn't depend on plans.
  const { noPlans } = usePlanSummary();

  return (
    <div data-placement={placement} className="flex flex-col items-center gap-4">
      {(lead === 'switching' || !noPlans) && (
        <div className="flex w-full flex-col items-stretch justify-center gap-3 sm:w-auto sm:flex-row">
          {lead === 'switching' && (
            <ButtonLink
              href={SWITCHING_CONTACT_PATH}
              className="min-h-11 px-6"
              onClick={() => trackEvent('switching_contact_click', { placement })}
            >
              {SWITCHING_TALK_CTA}
            </ButtonLink>
          )}
          {!noPlans && (
            <ButtonLink
              href={appLinks.trial}
              variant={lead === 'switching' ? 'outline' : 'primary'}
              className="min-h-11 px-6"
              onClick={() => trackEvent('trial_start_click', { placement })}
            >
              Start your free trial
            </ButtonLink>
          )}
          {!noPlans && lead !== 'switching' && (
            <ButtonLink
              href="/contact?topic=walkthrough"
              variant="outline"
              className="min-h-11 px-6"
              onClick={() => trackEvent('walkthrough_click', { placement })}
            >
              Get a 15-minute walkthrough
            </ButtonLink>
          )}
        </div>
      )}
      {!hideRecordsLine && (
        <p data-testid="trial-records-line" className="max-w-xl text-sm leading-5 text-foreground/80">
          {TRIAL_RECORDS_LINE}
        </p>
      )}
      <StartingPrice />
      {tourLink && (
        <Link
          href="/tour"
          className="inline-flex min-h-11 items-center text-sm font-medium text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          or take the 2-minute tour
        </Link>
      )}
    </div>
  );
}
