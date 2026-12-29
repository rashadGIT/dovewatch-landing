import type { Metadata } from 'next';
import Link from 'next/link';
import { LegalDocument, type LegalSection } from '@/components/legal-document';
import {
  BACKUP_ERASE_DAYS,
  CUSTODY_DELETION_CONFIRMED,
  CUSTODY_LOG_RETENTION_YEARS,
  DELETE_WITHIN_DAYS,
  READ_ONLY_MONTHS,
} from '@/lib/data-promises';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description:
    'How DoveWatch collects, uses, shares, and protects information in the DoveWatch application, the family portal, and this website.',
  alternates: { canonical: '/privacy' },
};

const LAST_UPDATED = 'December 28, 2026';

// Draft written from how the product actually handles data (hosting,
// integrations, AI features, retention). Have counsel review before relying
// on it. Keep the service-provider list in step with the backend.
const SECTIONS: LegalSection[] = [
  {
    id: 'scope',
    title: 'Who this policy covers',
    body: (
      <>
        <p>
          This policy explains how DoveWatch handles information in the DoveWatch application
          (app.dovewatch.com), the family portal, and this website (dovewatch.com), together the
          &ldquo;Service.&rdquo;
        </p>
        <p>
          Funeral homes (&ldquo;Customers&rdquo;) use DoveWatch to manage their cases. For
          information a funeral home enters about the families and people it serves, the funeral
          home decides what is collected and why, and DoveWatch processes it on the funeral
          home&rsquo;s behalf under our <Link href="/terms">Terms of Service</Link>. If you are a
          family member with a question about your information, you can also contact the funeral
          home directly.
        </p>
      </>
    ),
  },
  {
    id: 'collect',
    title: 'Information we collect',
    body: (
      <>
        <ul className="list-disc space-y-2 pl-6">
          <li>
            <strong className="font-medium text-foreground">Account information:</strong> names,
            work email addresses, phone numbers, roles, and sign-in and two-step verification
            details for funeral home staff.
          </li>
          <li>
            <strong className="font-medium text-foreground">Customer Data:</strong> what funeral
            homes and families enter, such as case details, information about the deceased, family
            contacts, arrangements, documents, photos, signatures, and messages.
          </li>
          <li>
            <strong className="font-medium text-foreground">Billing information:</strong> plan and
            subscription details. Card details are collected and stored by Stripe, not by DoveWatch.
          </li>
          <li>
            <strong className="font-medium text-foreground">Integration data:</strong> when a
            funeral home connects QuickBooks Online or Stripe, the connection details and the data
            exchanged to make the integration work (see section 4).
          </li>
          <li>
            <strong className="font-medium text-foreground">Usage and device data:</strong> log data
            such as IP address, browser type, pages used, and error reports, which we use to secure
            and improve the Service.
          </li>
          <li>
            <strong className="font-medium text-foreground">Website contact forms:</strong> what you
            send us through dovewatch.com, such as your name, funeral home, your role, message, and the hardest part of running your funeral home, if you pick one.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: 'use',
    title: 'How we use information',
    body: (
      <>
        <p>We use information to:</p>
        <ul className="list-disc space-y-2 pl-6">
          <li>
            provide, maintain, and support the Service, including features the funeral home turns
            on;
          </li>
          <li>
            send service emails, such as sign-in codes, notifications, and messages a funeral home
            sends to families;
          </li>
          <li>process subscription billing and family payments;</li>
          <li>secure the Service, prevent fraud and abuse, and keep audit records;</li>
          <li>understand how the Service is used so we can fix problems and improve it;</li>
          <li>comply with law and enforce our terms.</li>
        </ul>
        <p>We do not sell personal information, and we do not use Customer Data for advertising.</p>
      </>
    ),
  },
  {
    id: 'integrations',
    title: 'QuickBooks, Stripe, and other integrations',
    body: (
      <>
        <p>
          <strong className="font-medium text-foreground">QuickBooks Online.</strong> If a funeral
          home connects QuickBooks, we receive an authorization from Intuit for that funeral
          home&rsquo;s company and use it only to sync the records the funeral home chooses, such as
          customers, invoices, and payments, between DoveWatch and QuickBooks. Connection tokens are
          stored encrypted. We do not sell QuickBooks data or use it for any other purpose. When the
          funeral home disconnects QuickBooks, we delete the stored tokens and revoke the
          authorization with Intuit, unless another of the funeral home&rsquo;s locations still uses
          that QuickBooks company.
        </p>
        <p>
          <strong className="font-medium text-foreground">Stripe.</strong> Subscription billing and
          family payments are processed by Stripe. If a funeral home connects its own Stripe
          account, family payments are made to that account. Payment card details go directly to
          Stripe and are handled under Stripe&rsquo;s privacy policy.
        </p>
        <p>
          A funeral home can disconnect an integration at any time in Settings. Information already
          sent to a connected product is then governed by that provider&rsquo;s policies.
        </p>
      </>
    ),
  },
  {
    id: 'ai',
    title: 'AI-assisted features',
    body: (
      <p>
        Some features, such as scanning documents to fill in case details and helping draft obituary
        text, send the relevant content to an AI model provider to generate a result. We use
        providers that process this content to deliver the feature and do not use it to train their
        models. The person using the feature reviews the result before it is saved or shared.
      </p>
    ),
  },
  {
    id: 'sharing',
    title: 'How we share information',
    body: (
      <>
        <p>We share information only:</p>
        <ul className="list-disc space-y-2 pl-6">
          <li>
            with service providers that help us run the Service, under contracts that limit their
            use of it: cloud hosting and storage (Amazon Web Services), email delivery (Resend),
            payments (Stripe), AI features (Anthropic), error monitoring (Sentry), support and
            feedback tracking (ClickUp), and workflow automation (n8n);
          </li>
          <li>with integrations a funeral home chooses to connect, such as QuickBooks Online;</li>
          <li>
            with families and others when the funeral home directs it, such as through the family
            portal;
          </li>
          <li>
            when required by law, or to protect the rights, safety, or security of our customers,
            the public, or DoveWatch;
          </li>
          <li>
            as part of a merger, acquisition, or sale of assets, with the information remaining
            subject to this policy.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: 'security',
    title: 'Security',
    body: (
      <p>
        We protect information with safeguards appropriate to its sensitivity, including encryption
        in transit and at rest, encryption of especially sensitive fields, two-step verification
        (required for funeral directors and administrators, and available to all staff), strict separation of each
        funeral home&rsquo;s data, access controls, audit logging, and regular backups. No system is
        perfectly secure; if we learn of a breach affecting your information, we will notify
        affected customers as the law requires.
      </p>
    ),
  },
  {
    id: 'retention',
    title: 'Retention',
    body: (
      <>
        <p>
          We keep Customer Data for as long as the funeral home&rsquo;s account is active. A deleted
          case can be restored for 90 days, after which it may be archived to support
          funeral-home record-retention obligations and then permanently deleted. After a cancellation
          takes effect, the account stays available read-only for 30 days so the funeral home can
          export its data. After the 30 read-only days, the account is locked, but any funeral
          director on the account can still sign in to download Customer Data. We keep Customer Data
          until you ask us to delete it. Deleted Customer Data then follows the deleted-case schedule
          above, subject to any legal hold. Backups are kept for {BACKUP_ERASE_DAYS} days and then
          overwritten.
        </p>
        <p>
          If DoveWatch closes, accounts stay available read-only for {READ_ONLY_MONTHS} months after
          the Closing Date (defined in our <Link href="/terms#closing">Terms</Link>). Within{' '}
          {DELETE_WITHIN_DAYS} days after that period ends we delete Customer Data, and backups are
          erased within {BACKUP_ERASE_DAYS} days after that. Custody audit logs are kept sealed until
          their retention period ({CUSTODY_LOG_RETENTION_YEARS} years) ends
          {CUSTODY_DELETION_CONFIRMED ? ' and are then deleted' : ''}.
        </p>
      </>
    ),
  },
  {
    id: 'website',
    title: 'Cookies and analytics',
    body: (
      <>
        <p>
          This website uses Google Analytics to understand how visitors use dovewatch.com. We only
          load analytics cookies after you accept them through the cookie banner; declining means no
          analytics cookies are set. Google Analytics collects standard usage data (pages visited,
          referring site, device type) and receives no information about funeral home cases,
          families, or other data in the DoveWatch application.
        </p>
        <p>
          The DoveWatch application uses cookies that are necessary to keep you signed in and to
          protect your account. It does not use advertising cookies.
        </p>
      </>
    ),
  },
  {
    id: 'rights',
    title: 'Your choices and rights',
    body: (
      <p>
        Funeral directors can update staff names, roles, and email addresses. Funeral homes can
        correct records in the application and export or delete their Customer Data in Settings.
        Depending on where you live, you may have rights to access, correct, or delete personal
        information about you. If your information was entered by a funeral home, please contact
        that funeral home first; we will help them respond. You can also reach us through our{' '}
        <Link href="/contact">contact page</Link>.
      </p>
    ),
  },
  {
    id: 'children',
    title: 'Children',
    body: (
      <p>
        The Service is for funeral home businesses and is not directed to children. Information
        about a minor may appear in a case only as entered by the funeral home.
      </p>
    ),
  },
  {
    id: 'changes',
    title: 'Changes to this policy',
    body: (
      <p>
        We may update this policy. If a change is material, we will notify customers through the
        Service or by email before it takes effect, and we will update the date above.
      </p>
    ),
  },
  {
    id: 'contact',
    title: 'Contact',
    body: (
      <p>
        Questions about this policy or your information can be sent through our{' '}
        <Link href="/contact">contact page</Link>.
      </p>
    ),
  },
];

export default function PrivacyPage() {
  return <LegalDocument title="Privacy Policy" lastUpdated={LAST_UPDATED} sections={SECTIONS} />;
}
