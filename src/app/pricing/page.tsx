import type { Metadata } from 'next';
import Link from 'next/link';
import { Section } from '@/components/ui/section';
import { PricingPlans, PricingTrialNote } from '@/components/pricing-plans';
import { FoundingOffer } from '@/components/founding-offer';
import { RecordsStayYours } from '@/components/records-stay-yours';
import { Testimonials } from '@/components/testimonials';
import { appLinks } from '@/lib/app-links';
import { signupsClosed } from '@/lib/signups';
import { SWITCHING_PATH, SWITCHING_PRICING } from '@/lib/switching-copy';

export const metadata: Metadata = {
  title: 'Pricing',
  description:
    'Plans sized for independent funeral homes, from a single location to a multi-location group. No per-case pricing. Growth adds multi-location, analytics and tribute videos.',
  alternates: { canonical: '/pricing' },
};

export default function PricingPage() {
  return (
    <Section className="text-center">
      <h1 className="text-3xl font-semibold text-foreground">
        {signupsClosed() ? 'Pricing' : 'Choose a plan'}
      </h1>
      <p className="mx-auto mt-2 max-w-xl text-muted-foreground">
        {signupsClosed()
          ? 'Plans for existing customers are managed in Settings.'
          : 'Sized around what an independent funeral home actually needs, from a single location to a multi-location group. No per-case pricing. Growth adds multi-location, analytics and tribute videos.'}
      </p>
      <PricingTrialNote />
      <FoundingOffer placement="pricing" className="mt-6" />
      <PricingPlans />
      <Testimonials placement="pricing" className="mt-10" />
      <RecordsStayYours className="mt-10" />
      {!signupsClosed() && (
        <p data-testid="pricing-switching" className="mt-4 text-sm text-foreground/80">
          {SWITCHING_PRICING.question}{' '}
          <Link
            href={SWITCHING_PATH}
            className="inline-flex min-h-11 items-center font-medium text-primary underline underline-offset-2 hover:no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            {SWITCHING_PRICING.link}
          </Link>
        </p>
      )}
      {/* The closed notice above already carries the sign-in link. */}
      {!signupsClosed() && (
        <p className="mt-6 text-sm text-muted-foreground">
          Already have an account?{' '}
          <Link
            href={appLinks.login}
            className="inline-flex items-center gap-1 text-primary hover:underline"
          >
            Sign In
            <span aria-hidden="true" className="text-[0.85em] opacity-70">
              &#8599;
            </span>
          </Link>
        </p>
      )}
    </Section>
  );
}
