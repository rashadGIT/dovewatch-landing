import type { Metadata } from 'next';
import Link from 'next/link';
import { LayoutList, Building2, Globe, MessageCircle } from 'lucide-react';
import { Section } from '@/components/ui/section';
import { Card } from '@/components/ui/card';
import { TrialCta } from '@/components/trial-cta';
import { Testimonials } from '@/components/testimonials';
import { OG_BASE } from '@/lib/seo';
import { OWNERSHIP_SHORT } from '@/lib/ownership';
import { signupsClosed } from '@/lib/signups';
import { SWITCHING_PATH, SWITCHING_WHY_LINK } from '@/lib/switching-copy';

const TITLE = 'Why DoveWatch';
const DESCRIPTION =
  'Most funeral software tries to do everything. DoveWatch does one thing first: makes sure nothing in a service gets missed.';

export const metadata: Metadata = {
  // Absolute, so the layout's "%s — DoveWatch" template doesn't print
  // "Why DoveWatch — DoveWatch".
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: '/why-dovewatch' },
  openGraph: {
    ...OG_BASE,
    url: '/why-dovewatch',
    title: TITLE,
    description: DESCRIPTION,
  },
};

// No competitor names, no "unlike X", no other product's prices. Every line
// must be true of the product in production today.
const reasons = [
  {
    icon: LayoutList,
    title: 'The parts you use every day',
    body: 'Fewer screens, each one your staff will actually open.',
  },
  {
    icon: Building2,
    title: 'Independent, like you',
    body: `${OWNERSHIP_SHORT} Made for family-owned homes, whether you run one location or several.`,
    // Law 20: the full ownership facts are on the About page.
    link: { href: '/about', label: 'How we\'re owned' },
    testId: 'independence-card',
  },
  {
    icon: Globe,
    title: 'Nothing to install',
    body: 'It runs in your browser, so your staff can start on a case the first day.',
  },
];

export default function WhyDoveWatchPage() {
  return (
    <Section>
      <h1 className="text-3xl font-semibold text-foreground">{TITLE}</h1>
      <p className="mt-2 max-w-2xl text-muted-foreground">{DESCRIPTION}</p>
      <div className="mt-10 grid gap-4 sm:grid-cols-2">
        {reasons.map((reason) => (
          <Card key={reason.title} data-testid={reason.testId}>
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <reason.icon className="h-5 w-5" aria-hidden="true" />
            </span>
            <h2 className="mt-3 text-lg font-semibold text-foreground">{reason.title}</h2>
            <p className="mt-2 text-sm text-muted-foreground">{reason.body}</p>
            {reason.link && (
              <Link
                href={reason.link.href}
                className="mt-2 inline-block py-2 text-sm font-medium text-primary hover:underline"
              >
                {reason.link.label}
              </Link>
            )}
          </Card>
        ))}
        <Card>
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <MessageCircle className="h-5 w-5" aria-hidden="true" />
          </span>
          <h2 className="mt-3 text-lg font-semibold text-foreground">Questions? Talk to us</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            <Link href="/contact" className="font-medium text-primary underline underline-offset-2">
              Send us a note
            </Link>{' '}
            and the team that builds DoveWatch will answer.
          </p>
        </Card>
      </div>
      {/* On its own line, so it doesn't read as a comparison beside a card.
          Law 29: nobody is moving in once signups close. */}
      {!signupsClosed() && (
        <p data-testid="why-switching" className="mt-4">
          <Link
            href={SWITCHING_PATH}
            className="inline-flex min-h-11 items-center text-sm font-medium text-primary underline underline-offset-2 hover:no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            {SWITCHING_WHY_LINK}
          </Link>
        </p>
      )}
      <Testimonials placement="why" className="mt-12" />
      <div className="mt-12">
        <TrialCta placement="why_dovewatch" />
      </div>
    </Section>
  );
}
