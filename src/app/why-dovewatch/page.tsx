import type { Metadata } from 'next';
import Link from 'next/link';
import { LayoutList, Building2, Globe, MessageCircle } from 'lucide-react';
import { Section } from '@/components/ui/section';
import { Card } from '@/components/ui/card';
import { ButtonLink } from '@/components/ui/button';
import { OG_BASE } from '@/lib/seo';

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
    title: 'Built for independent homes',
    body: 'Made for family-owned homes, whether you run one location or several — not national chains.',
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
          <Card key={reason.title}>
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <reason.icon className="h-5 w-5" aria-hidden="true" />
            </span>
            <h2 className="mt-3 text-lg font-semibold text-foreground">{reason.title}</h2>
            <p className="mt-2 text-sm text-muted-foreground">{reason.body}</p>
          </Card>
        ))}
        <Card>
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <MessageCircle className="h-5 w-5" aria-hidden="true" />
          </span>
          <h2 className="mt-3 text-lg font-semibold text-foreground">Questions? Talk to us</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            <Link href="/contact" className="font-medium text-primary hover:underline">
              Send us a note
            </Link>{' '}
            and the team that builds DoveWatch will answer.
          </p>
        </Card>
      </div>
      <div className="mt-10 flex items-center justify-center gap-3">
        <ButtonLink href="/pricing">See Pricing</ButtonLink>
        <ButtonLink href="/contact" variant="outline">
          Talk to Sales
        </ButtonLink>
      </div>
    </Section>
  );
}
