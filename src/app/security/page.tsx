import type { Metadata } from 'next';
import Link from 'next/link';
import {
  Lock,
  Building2,
  KeyRound,
  ScrollText,
  DatabaseBackup,
  Cloud,
  Users,
  Archive,
  Mail,
} from 'lucide-react';
import { Section } from '@/components/ui/section';
import { Card } from '@/components/ui/card';
import { ButtonLink } from '@/components/ui/button';

export const metadata: Metadata = {
  title: 'Security & Trust',
  description:
    'How DoveWatch protects your funeral home’s records: encryption, separation between homes, two-step verification, activity logs, daily database backups, and secure hosting.',
  alternates: { canonical: '/security' },
};

const topics = [
  {
    icon: Lock,
    title: 'Encryption',
    body: 'Every connection to DoveWatch uses HTTPS (TLS 1.2 or newer). The database and stored files are encrypted at rest. Social Security numbers entered on the death certificate, and accounting connection tokens, get an extra layer of encryption on top of that.',
  },
  {
    icon: Building2,
    title: 'Each home’s data is kept separate',
    body: 'Each funeral home’s records are kept separate from every other home’s. Automated tests check that separation before every release of our server software.',
  },
  {
    icon: KeyRound,
    title: 'Sign-in',
    body: 'Two-step verification is required for funeral directors and administrators, and available to all staff. Passwords must be strong. When you change or reset a password, we also check it against lists of passwords known to have leaked.',
  },
  {
    icon: ScrollText,
    title: 'Audit trail',
    body: 'When signed-in staff add, change, or delete case records, we log who did it and when. E-signatures keep a fingerprint of the exact text that was signed, plus the time and the IP address.',
  },
  {
    icon: DatabaseBackup,
    title: 'Backups',
    body: 'The database is backed up every day. Backups are kept for 35 days, with a copy in a second AWS region. In November 2026 we completed a test restore of the database. Uploaded documents are stored with version history.',
  },
  {
    icon: Cloud,
    title: 'Hosting',
    body: 'Our app and database run on Amazon Web Services in the United States. The app sits behind a web application firewall, with threat detection and logging of activity in our AWS account turned on. Some service providers also handle data for us. They are listed in our Privacy Policy.',
  },
  {
    icon: Users,
    title: 'Families',
    body: 'The family portal uses one-time codes sent by email, and secure sessions that expire.',
  },
  {
    icon: Archive,
    title: 'Deleted cases',
    body: 'If a case is deleted by mistake, it can be restored for 90 days. Contact us and we will help.',
  },
];

export default function SecurityPage() {
  return (
    <>
      <Section>
        <h1 className="text-3xl font-semibold text-foreground">Security &amp; Trust</h1>
        <p className="mt-2 max-w-2xl text-muted-foreground">
          Families trust you with their most private moments. You trust us with the records that go
          with them. Here is, in plain words, how we protect that information.
        </p>
        <div className="mt-10 grid gap-4 sm:grid-cols-2">
          {topics.map((topic) => (
            <Card key={topic.title} className="transition-shadow hover:shadow-md">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <topic.icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <h2 className="mt-3 text-lg font-semibold text-foreground">{topic.title}</h2>
              <p className="mt-2 text-sm text-muted-foreground">{topic.body}</p>
            </Card>
          ))}
        </div>
      </Section>
      <Section className="pt-0 text-center">
        <Card className="mx-auto max-w-2xl">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Mail className="h-5 w-5" aria-hidden="true" />
          </span>
          <h2 className="mt-3 text-lg font-semibold text-foreground">
            Questions or a security concern?
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Write to{' '}
            <a href="mailto:support@dovewatch.com" className="text-primary hover:underline">
              support@dovewatch.com
            </a>
            . For how we collect and use information, read our{' '}
            <Link href="/privacy" className="text-primary hover:underline">
              Privacy Policy
            </Link>
            .
          </p>
          <div className="mt-6">
            <ButtonLink href="/contact">Contact us</ButtonLink>
          </div>
        </Card>
      </Section>
    </>
  );
}
