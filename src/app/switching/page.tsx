import type { Metadata } from 'next';
import Link from 'next/link';
import { Archive, Check, Info } from 'lucide-react';
import { Section } from '@/components/ui/section';
import { Card } from '@/components/ui/card';
import { CopyRequest } from '@/components/copy-request';
import { RecordsStayYours } from '@/components/records-stay-yours';
import { SignupsClosedNotice } from '@/components/signups-closed';
import { TrialCta } from '@/components/trial-cta';
import { OG_BASE } from '@/lib/seo';
import { signupsClosed } from '@/lib/signups';
import {
  SWITCHING_CONTACT_PATH,
  SWITCHING_DESCRIPTION,
  SWITCHING_INCLUDED,
  SWITCHING_LEAD,
  SWITCHING_PATH,
  SWITCHING_REQUEST,
  SWITCHING_STEPS,
  SWITCHING_TITLE,
  SWITCHING_WHAT_MOVES,
  SWITCHING_WHILE,
} from '@/lib/switching-copy';

export const metadata: Metadata = {
  title: { absolute: SWITCHING_TITLE },
  description: SWITCHING_DESCRIPTION,
  alternates: { canonical: SWITCHING_PATH },
  openGraph: {
    ...OG_BASE,
    url: SWITCHING_PATH,
    title: SWITCHING_TITLE,
    description: SWITCHING_DESCRIPTION,
  },
};

const textLink =
  'font-medium text-primary underline underline-offset-2 hover:no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary';

const h2 = 'text-2xl font-semibold text-foreground';

// Three groups told apart by heading and icon, never by colour alone.
const groups = [
  { icon: Check, ...SWITCHING_WHAT_MOVES.comes, intro: undefined },
  { icon: Info, ...SWITCHING_WHAT_MOVES.note, intro: undefined },
  { icon: Archive, ...SWITCHING_WHAT_MOVES.stays },
];

function StepNumber({ n }: { n: number }) {
  return (
    <span
      aria-hidden="true"
      className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary"
    >
      {n}
    </span>
  );
}

export default function SwitchingPage() {
  if (signupsClosed()) {
    return (
      <Section className="text-center">
        <h1 className="text-3xl font-semibold text-foreground">{SWITCHING_TITLE}</h1>
        <SignupsClosedNotice className="mt-4" />
      </Section>
    );
  }

  const { ask, send, rest } = SWITCHING_STEPS;
  const steps = [
    {
      title: ask.title,
      body: (
        <>
          <p>
            {ask.body} {ask.linkBefore}
            <a href="#request" className={textLink}>
              {ask.link}
            </a>
            {ask.linkAfter}
          </p>
        </>
      ),
    },
    {
      title: send.title,
      body: (
        <>
          <p>{send.signedUp}</p>
          <p className="mt-2">
            {send.before}
            <Link href={SWITCHING_CONTACT_PATH} className={textLink}>
              {send.link}
            </Link>
            {send.after}
          </p>
        </>
      ),
    },
    ...rest.map((step) => ({ title: step.title, body: <p>{step.body}</p> })),
  ];

  return (
    <Section>
      <div className="mx-auto max-w-3xl">
        <h1 className="text-3xl font-semibold text-foreground">{SWITCHING_TITLE}</h1>
        <p className="mt-3 text-base text-foreground/80">{SWITCHING_LEAD}</p>

        <Card data-testid="switching-included" className="mt-8">
          <h2 className="text-lg font-semibold text-foreground">{SWITCHING_INCLUDED.heading}</h2>
          <ul role="list" className="mt-3 space-y-2 text-base text-foreground/80">
            {SWITCHING_INCLUDED.offer.map((line) => (
              <li key={line} className="flex gap-2">
                <Check className="mt-1 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                <span>{line}</span>
              </li>
            ))}
          </ul>
          {SWITCHING_INCLUDED.limits.map((line) => (
            <p key={line} className="mt-3 text-base text-foreground/80">
              {line}
            </p>
          ))}
          <a href="#what-comes-over" className={`mt-2 inline-flex min-h-11 items-center text-base ${textLink}`}>
            {SWITCHING_INCLUDED.link}
          </a>
        </Card>
      </div>

      <div id="what-comes-over" data-testid="switching-what-moves" className="mt-12 scroll-mt-24">
        <h2 className={`mx-auto max-w-3xl lg:max-w-none ${h2}`}>{SWITCHING_WHAT_MOVES.heading}</h2>
        <div
          data-testid="switching-groups"
          className="mx-auto mt-4 grid max-w-3xl gap-4 lg:max-w-none lg:grid-cols-3"
        >
          {groups.map((group) => (
            <Card key={group.title}>
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <group.icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="mt-3 text-lg font-semibold text-foreground">{group.title}</h3>
              {group.intro && <p className="mt-2 text-base text-foreground/80">{group.intro}</p>}
              <ul className="mt-2 list-disc space-y-2 pl-5 text-base text-foreground/80">
                {group.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </Card>
          ))}
        </div>
      </div>

      <div className="mx-auto max-w-3xl">
        <h2 className={`mt-12 ${h2}`}>{SWITCHING_STEPS.heading}</h2>
        <ol role="list" className="mt-4 space-y-6">
          {steps.map((step, index) => (
            <li key={step.title} className="flex gap-4">
              <StepNumber n={index + 1} />
              <div>
                <h3 className="text-lg font-semibold text-foreground">{step.title}</h3>
                <div className="mt-1 text-base text-foreground/80">{step.body}</div>
              </div>
            </li>
          ))}
        </ol>

        <Card id="request" data-testid="switching-request" className="mt-12 scroll-mt-24">
          <h2 className={h2}>{SWITCHING_REQUEST.heading}</h2>
          <CopyRequest />
        </Card>

        <h2 className={`mt-12 ${h2}`}>{SWITCHING_WHILE.heading}</h2>
        <ul className="mt-4 list-disc space-y-2 pl-5 text-base text-foreground/80">
          {SWITCHING_WHILE.lines.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </div>

      <RecordsStayYours className="mt-12" />

      <div className="mt-12">
        <TrialCta placement="switching" lead="switching" hideRecordsLine />
      </div>
    </Section>
  );
}
