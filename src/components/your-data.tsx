import type { ReactNode } from 'react';
import Link from 'next/link';
import { Section } from '@/components/ui/section';
import { Card } from '@/components/ui/card';
import { WithYourDataLink } from '@/components/with-your-data-link';
import { PRICING_RECORDS_LINES } from '@/lib/records-copy';
import {
  BACKUP_ERASE_DAYS,
  CLOSING_NOTICE_DAYS,
  CUSTODY_DELETION_CONFIRMED,
  CUSTODY_LOG_RETENTION_YEARS,
  DELETE_WITHIN_DAYS,
  READ_ONLY_MONTHS,
  REMINDER_DAYS,
  RESERVE_FUNDED,
  STEWARD_NAMED,
  TERMS_CONTROL,
  YOUR_DATA_UPDATED,
} from '@/lib/data-promises';

const [EXPORT_ANY_TIME, , IF_YOU_CANCEL] = PRICING_RECORDS_LINES;
const TOTAL_MONTHS = CLOSING_NOTICE_DAYS / 30 + READ_ONLY_MONTHS;
const [first, second, third] = REMINDER_DAYS;

const link = 'font-medium text-primary underline underline-offset-2';

// The flags are props so tests can cover both states; the site always uses
// the defaults from src/lib/data-promises.ts.
export function YourData({
  stewardNamed = STEWARD_NAMED,
  reserveFunded = RESERVE_FUNDED,
  custodyDeletionConfirmed = CUSTODY_DELETION_CONFIRMED,
}: {
  stewardNamed?: boolean;
  reserveFunded?: boolean;
  custodyDeletionConfirmed?: boolean;
}) {
  const glance = [
    { term: 'Any time', detail: EXPORT_ANY_TIME },
    { term: 'If you cancel', detail: (
        <WithYourDataLink text={IF_YOU_CANCEL} href="#if-we-close" label="What if DoveWatch closes?" />
      ) },
    {
      term: 'If we decide to close',
      detail: `${CLOSING_NOTICE_DAYS} days' notice, then ${READ_ONLY_MONTHS} months to view and download, about ${TOTAL_MONTHS} months in all.`,
    },
  ];

  return (
    <Section>
      <div className="mx-auto max-w-2xl text-lg leading-relaxed text-foreground/80">
        <h1 className="text-3xl font-semibold leading-tight text-foreground">
          Your records, start to finish
        </h1>
        <p className="mt-4">
          Your families&apos; records belong to your funeral home. Here&apos;s how you keep them,
          whatever happens to your account or to us.
        </p>
        <p className="mt-2 text-sm text-muted-foreground">Updated {YOUR_DATA_UPDATED}</p>

        <Card className="mt-8">
          <h2 className="text-lg font-semibold text-foreground">At a glance</h2>
          <dl className="mt-2 divide-y divide-border">
            {glance.map(({ term, detail }) => (
              <div key={term} className="py-4 last:pb-0">
                <dt className="text-base font-semibold text-foreground">{term}</dt>
                <dd className="mt-1 text-base leading-relaxed">{detail}</dd>
              </div>
            ))}
          </dl>
        </Card>

        <Topic id="if-we-close" title="What if DoveWatch closes?">
          <ol className="list-decimal space-y-4 pl-6 marker:font-semibold marker:text-foreground">
            <li>
              If we decide to close, we email your account owner and every funeral director on your
              account at least {CLOSING_NOTICE_DAYS} days before your account becomes view-only.
              Keep your email address up to date in Settings.
            </li>
            <li>
              For those {CLOSING_NOTICE_DAYS} days you can keep working as usual. You won&apos;t be
              charged for any time after them, and we&apos;ll refund anything you&apos;ve already
              paid for that time.
            </li>
            <li>
              Then your account stays open for {READ_ONLY_MONTHS} months so you can view and
              download your records, but not change them.
            </li>
            <li>
              We send reminders {first}, {second} and {third} days before access ends.
            </li>
            <li>
              The service then stops. After that date, memorial pages and the family portal go
              offline, so let families know in good time.
            </li>
            <li>
              Within {DELETE_WITHIN_DAYS} days after access ends, we delete your records from our
              systems, and backup copies are erased within {BACKUP_ERASE_DAYS} days after that. If
              you used custody tracking, its sealed audit log is kept until its{' '}
              {CUSTODY_LOG_RETENTION_YEARS}-year retention period ends
              {custodyDeletionConfirmed ? ' and is then deleted' : ''}. This replaces our usual
              promise to keep a cancelled account&apos;s records until you ask us to delete them.
            </li>
          </ol>
        </Topic>

        <Topic id="sudden" title="What if DoveWatch closes suddenly?">
          <p>
            A small company can close without warning, for example through bankruptcy or the
            founder&apos;s death.
          </p>
          {stewardNamed && (
            <p>We&apos;ve named a person to carry out these steps if the founder can&apos;t.</p>
          )}
          {reserveFunded && (
            <p>
              We keep money set aside to keep the app open view-only for the full {READ_ONLY_MONTHS}{' '}
              months.
            </p>
          )}
          <p>
            In that case we can&apos;t promise {CLOSING_NOTICE_DAYS} days&apos; notice. Your best
            protection is your own copy: we suggest downloading one every three months.
          </p>
        </Topic>

        <Topic id="deleted" title="What if I deleted my account?">
          <p>Deleting closes it right away, and it isn&apos;t reopened if DoveWatch closes.</p>
        </Topic>

        <Topic id="sold" title="What if DoveWatch is sold?">
          {/* TODO(#56): once /terms has section#ownership-change, link there and use:
              "If DoveWatch's ownership changes, our Terms say what happens, including how much
              notice you get and your right to cancel." */}
          <p>
            Our{' '}
            <Link href="/terms#general" className={link}>
              Terms
            </Link>{' '}
            say what happens if DoveWatch is sold.
          </p>
        </Topic>

        <Topic id="limits" title="What we can't promise">
          <p>
            That the app runs after the view-only period ends. Your downloaded copy is the one that
            lasts, so keep it somewhere safe and backed up for as long as your state requires.
          </p>
        </Topic>

        <p className="mt-12 border-t border-border pt-6 text-base text-muted-foreground">
          {TERMS_CONTROL}
        </p>
        <p className="text-base">
          <Link href="/terms#closing" className={`inline-flex min-h-11 items-center ${link}`}>
            Read that part of our Terms
          </Link>
        </p>
      </div>
    </Section>
  );
}

function Topic({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-heading`} className="mt-12 scroll-mt-24">
      <h2 id={`${id}-heading`} className="text-xl font-semibold text-foreground">
        {title}
      </h2>
      <div className="mt-4 space-y-4">{children}</div>
    </section>
  );
}
