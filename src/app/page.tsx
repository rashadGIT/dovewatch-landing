import type { Metadata } from 'next';
import Link from 'next/link';
import { ListChecks, Medal, ShieldCheck, Check } from 'lucide-react';
import { Section } from '@/components/ui/section';
import { Card } from '@/components/ui/card';
import { TrialCta } from '@/components/trial-cta';
import { PriceListPreview } from '@/components/price-list-preview';
import { FoundingOffer } from '@/components/founding-offer';
import { Testimonials } from '@/components/testimonials';
import { NotYet } from '@/components/not-yet';
import { SITE_DESCRIPTION } from '@/lib/seo';
import { OWNERSHIP_SHORT, WHAT_WE_DONT_SELL } from '@/lib/ownership';
import { signupsClosed } from '@/lib/signups';

export const metadata: Metadata = {
  description: SITE_DESCRIPTION,
  alternates: { canonical: '/' },
};

// Lead with the checklist, then veterans, then the published price (docs/13
// §7). Only claims that are live in production belong here.
const highlights = [
  {
    icon: ListChecks,
    title: 'Every required step, done',
    body: "Each service type has its own checklist. A case can't be closed with a required step still open. Only a funeral director can sign one off, with a written reason kept on the case.",
  },
  {
    icon: Medal,
    title: 'Veterans handled properly',
    body: 'Mark a case as a veteran and the VA steps are added to its checklist automatically.',
  },
  {
    icon: ShieldCheck,
    title: 'Your prices, published',
    body: 'Your General Price List on your own public page, dated each time you publish.',
  },
];

const priceTransparencyPoints = [
  'A public price list page for your home, ready to link from your website.',
  'Every published price list is dated and kept, so you can show which prices were in effect on any date.',
  'Your basic services fee and cash advance items get their own labels and sections, using the Funeral Rule\'s terms.',
];

const steps = [
  {
    number: '1',
    title: 'Families complete intake online',
    body: 'A guided form replaces the paper packet — no re-keying handwritten details back at the office.',
  },
  {
    number: '2',
    title: 'Your team runs the case in one place',
    body: 'Tasks, deadlines, contacts, and e-signatures live on one shared timeline your whole staff can see.',
  },
  {
    number: '3',
    title: 'Nothing closes half-done',
    body: "Required steps stay open until they're finished or signed off by your funeral director, so every case is complete before it's closed.",
  },
];

export default function HomePage() {
  return (
    <>
      <div className="relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 -top-32 -z-10 flex justify-center"
        >
          <div className="h-72 w-[36rem] rounded-full bg-primary/10 blur-3xl" />
        </div>
        <Section className="text-center">
          <span className="inline-flex items-center rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground">
            Built for independent funeral homes
          </span>
          <h1 className="mt-5 text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
            Never miss a step in a service again.
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-muted-foreground">
            DoveWatch won&apos;t let a case close until every required step is done, or signed off
            by your funeral director with a reason.
          </p>
          <div className="mt-8">
            <TrialCta placement="hero" tourLink />
          </div>
          <FoundingOffer placement="home_hero" className="mt-10" />
        </Section>
      </div>

      {/* pt-0: the hero's own bottom padding is gap enough. */}
      <Section className="pt-0">
        <div className="grid gap-4 md:grid-cols-3">
          {highlights.map((item) => (
            <Card key={item.title} className="transition-shadow hover:shadow-md">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <item.icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <h2 className="mt-3 text-lg font-semibold text-foreground">{item.title}</h2>
              <p className="mt-2 text-sm text-muted-foreground">{item.body}</p>
            </Card>
          ))}
        </div>
        <div className="mt-8 text-center">
          <Link href="/features" className="text-sm font-medium text-primary hover:underline">
            See all features &rarr;
          </Link>
        </div>
      </Section>

      <div className="border-t border-border">
        <NotYet className="mx-auto w-full max-w-5xl px-6 py-16" />
      </div>

      <Section className="border-t border-border">
        <div className="grid items-center gap-10 md:grid-cols-2 md:gap-12">
          <div>
            <h2 className="text-2xl font-semibold text-foreground">Your prices, in the open</h2>
            <ul className="mt-6 space-y-4">
              {priceTransparencyPoints.map((point) => (
                <li key={point} className="flex gap-3 text-base text-muted-foreground">
                  <Check className="mt-1 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>
          <PriceListPreview />
        </div>
      </Section>

      <Section className="border-t border-border">
        <h2 className="text-center text-2xl font-semibold text-foreground">How it works</h2>
        <div className="mt-10 grid gap-8 md:grid-cols-3">
          {steps.map((step) => (
            <div key={step.number}>
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
                {step.number}
              </span>
              <h3 className="mt-3 text-base font-semibold text-foreground">{step.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{step.body}</p>
            </div>
          ))}
        </div>
      </Section>

      {/* Law 20: independence backs up the promise; it is not the headline. */}
      <div data-testid="independence" className="border-t border-border">
        <Section className="text-center">
          <h2 className="text-2xl font-semibold text-foreground">Independent, like you</h2>
          <p className="mx-auto mt-3 max-w-xl text-base text-muted-foreground">
            {OWNERSHIP_SHORT} {WHAT_WE_DONT_SELL}
          </p>
          <Link
            href="/about"
            className="mt-2 inline-block py-2 text-sm font-medium text-primary hover:underline"
          >
            How we&apos;re owned <span aria-hidden="true">&rarr;</span>
          </Link>
        </Section>
      </div>

      <Testimonials placement="home" />

      {!signupsClosed() && (
        <section className="border-t border-border bg-secondary/50">
          <div className="mx-auto w-full max-w-5xl px-6 py-16 text-center">
            <h2 className="text-3xl font-semibold tracking-tight text-foreground">
              Ready when you are.
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-lg text-muted-foreground">
              Every required step, checked before a case closes.
            </p>
            <div className="mt-8">
              <TrialCta placement="home_end" />
            </div>
          </div>
        </section>
      )}
    </>
  );
}
