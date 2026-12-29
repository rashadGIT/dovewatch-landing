import type { Metadata } from 'next';
import Link from 'next/link';
import { Building2, FolderDown, UserRound } from 'lucide-react';
import { Section } from '@/components/ui/section';
import { Card } from '@/components/ui/card';
import { TrialCta } from '@/components/trial-cta';
import { WithYourDataLink } from '@/components/with-your-data-link';
import { OG_BASE } from '@/lib/seo';
import {
  FOUNDER_DISPLAY,
  OWNERSHIP_CLAIM,
  TAGLINE,
  WHAT_WE_DONT_SELL,
  formatConfirmedOn,
} from '@/lib/ownership';
import { DECISIONS, EXPORT_LINE, STORY } from '@/lib/about-copy';

const TITLE = 'About DoveWatch';
const DESCRIPTION =
  'DoveWatch is founder-owned and built in Texas, with no outside investors. Here is who builds it and why that matters to your home.';

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: '/about' },
  openGraph: {
    ...OG_BASE,
    url: '/about',
    title: TITLE,
    description: DESCRIPTION,
  },
};

export default function AboutPage() {
  return (
    <Section>
      <h1 className="text-3xl font-semibold text-foreground">{TITLE}</h1>
      <p className="mt-2 max-w-2xl text-lg text-muted-foreground">{TAGLINE}</p>

      <div className="mt-10 grid gap-4 md:grid-cols-2">
        <Card className="md:col-span-2" data-testid="about-who">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <UserRound className="h-5 w-5" aria-hidden="true" />
          </span>
          <h2 className="mt-3 text-lg font-semibold text-foreground">Who builds it</h2>
          <p className="mt-1 text-base font-medium text-foreground">
            {FOUNDER_DISPLAY}, founder · Built in Texas
          </p>
          <p className="mt-3 max-w-3xl text-base leading-relaxed text-foreground/80">{STORY}</p>
        </Card>

        <Card data-testid="about-owned">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Building2 className="h-5 w-5" aria-hidden="true" />
          </span>
          <h2 className="mt-3 text-lg font-semibold text-foreground">How we&apos;re owned</h2>
          <p className="mt-2 text-base leading-relaxed text-foreground/80">{OWNERSHIP_CLAIM}</p>
          <p className="mt-3 text-base leading-relaxed text-foreground/80">{WHAT_WE_DONT_SELL}</p>
          <p className="mt-3 text-base leading-relaxed text-foreground/80">{DECISIONS}</p>
          <p className="mt-4 text-sm text-muted-foreground">
            Ownership facts last confirmed{' '}
            <span className="whitespace-nowrap">{formatConfirmedOn()}</span>.
          </p>
        </Card>

        <Card data-testid="about-records">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <FolderDown className="h-5 w-5" aria-hidden="true" />
          </span>
          <h2 className="mt-3 text-lg font-semibold text-foreground">Your records stay yours</h2>
          <p className="mt-2 max-w-3xl text-base leading-relaxed text-foreground/80">
            <WithYourDataLink text={EXPORT_LINE} />
          </p>
          <p className="mt-3 max-w-3xl text-base leading-relaxed text-foreground/80">
            How we protect them is on our{' '}
            <Link href="/security" className="font-medium text-primary underline underline-offset-2">
              security page
            </Link>
            .
          </p>
        </Card>
      </div>

      <div className="mt-12">
        <TrialCta placement="about_end" />
      </div>
    </Section>
  );
}
