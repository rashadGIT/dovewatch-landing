import type { Metadata } from 'next';
import Link from 'next/link';
import { LegalDocument, type LegalSection } from '@/components/legal-document';
import {
  CANCEL_WINDOW_DAYS,
  COMPANY_LEGAL_NAME,
  LATE_NOTICE_DAYS,
  NOTICE_DAYS,
  OWNER_FOUNDER_AS_OF,
  formatConfirmedOn,
} from '@/lib/ownership';

export const metadata: Metadata = {
  title: 'Terms of Service',
  description:
    'The terms that govern a funeral home’s use of DoveWatch, including subscriptions, payments, integrations, and customer data.',
  alternates: { canonical: '/terms' },
};

const LAST_UPDATED = 'December 25, 2026';

// Draft terms written from how the product actually works (billing,
// Stripe Connect, QuickBooks, retention). Have counsel review before relying
// on them. "If our ownership changes" (Law 20) must not reach main until
// counsel signs off; see docs/legal/law20-independence-substantiation.md.

const OWNERSHIP_LINK = <a href="#ownership-change">If our ownership changes</a>;
const SECTIONS: LegalSection[] = [
  {
    id: 'agreement',
    title: 'Agreement',
    body: (
      <>
        <p>
          These Terms of Service (the &ldquo;Terms&rdquo;) govern access to and use of DoveWatch,
          including the web application at app.dovewatch.com, the family portal, and related
          services (together, the &ldquo;Service&rdquo;). &ldquo;DoveWatch,&rdquo; &ldquo;we,&rdquo;
          and &ldquo;us&rdquo; refer to {COMPANY_LEGAL_NAME}, a Texas limited liability company that
          provides the Service. &ldquo;Owner-Founder&rdquo; means the individual who was the sole
          member of {COMPANY_LEGAL_NAME} on {formatConfirmedOn(OWNER_FOUNDER_AS_OF)}. &ldquo;Customer&rdquo; and
          &ldquo;you&rdquo; refer to the funeral home or other organization that signs up, and the
          people it authorizes to use the Service.
        </p>
        <p>
          By creating an account, starting a trial, or using the Service, you agree to these Terms
          on behalf of your organization and confirm you have authority to do so. If you do not
          agree, do not use the Service.
        </p>
      </>
    ),
  },
  {
    id: 'service',
    title: 'The Service',
    body: (
      <p>
        DoveWatch is software for funeral home operations: case management, digital intake, task
        checklists, documents and e-signatures, price list tools, family communication, and related
        features. Features vary by plan. We may improve, change, or retire features over time; if we
        remove a feature that is material to your plan, we will tell you in advance where practical.
      </p>
    ),
  },
  {
    id: 'accounts',
    title: 'Accounts and users',
    body: (
      <>
        <p>
          You are responsible for the people you invite, the roles you give them, and everything
          done under your account. Keep sign-in credentials confidential, use two-step verification
          where the Service requires it, and tell us promptly through our{' '}
          <Link href="/contact">contact page</Link> if you believe an account has been compromised.
        </p>
        <p>You must provide accurate account and billing information and keep it current.</p>
      </>
    ),
  },
  {
    id: 'billing',
    title: 'Trials, subscriptions, and billing',
    body: (
      <>
        <p>
          New accounts may start with a free trial. The standard trial is 14 days; a promotional
          offer may set a different length, which will be shown when you sign up. When a trial ends,
          your subscription begins and your payment method is charged unless you cancel first.
        </p>
        <p>
          Subscriptions are billed in advance for each billing period through our payment processor,
          Stripe, and renew automatically until cancelled. You can cancel at any time in Settings
          (or, for a plan managed by DoveWatch, by contacting us). Except as stated in{' '}
          {OWNERSHIP_LINK}, cancellation takes effect at the end of the current billing period, and
          fees already paid are not refunded for partial periods except where the law requires.
        </p>
        <p>
          Prices do not include taxes, which are your responsibility where applicable. We may change
          prices with at least 30 days&rsquo; notice; a change applies from your next billing period
          after the notice. If a payment fails, the account keeps full access for a 14-day grace
          period, after which it may become read-only until the payment is resolved.
        </p>
      </>
    ),
  },
  {
    id: 'founding-discount',
    title: 'Founding discount',
    body: (
      <>
        <p>
          We offer the founding discount to the first 25 homes that claim a spot. The offer ends
          when all 25 spots are taken or on June 30, 2027 at 11:59 pm Central, whichever comes
          first. Once the offer closes it isn&rsquo;t extended or reopened. It applies to
          self-service Starter and Growth plans, not to plans managed by DoveWatch.
        </p>
        <ul className="list-disc space-y-2 pl-6">
          <li>
            The discount is 25% of your Starter or Growth plan&rsquo;s then-current list price.
            List prices may change as described under{' '}
            <a href="#billing">Trials, subscriptions, and billing</a>; the 25% stays the same.
          </li>
          <li>
            It follows plan changes: it stays when you move between Starter and Growth or between
            monthly and yearly billing.
          </li>
          <li>
            It ends when a cancellation takes effect, and isn&rsquo;t restored if you subscribe
            again later.
          </li>
          <li>
            A spot is claimed when your trial subscription starts while a spot is open. Spots held
            by trials that end without a payment reopen while the offer is still running.
          </li>
          <li>
            &ldquo;Paid&rdquo; means a billed invoice, even one covered by referral credit. Once a
            home has paid, its spot stays taken.
          </li>
          <li>
            It doesn&rsquo;t combine with discount codes. It can be used with a trial-length offer,
            such as a longer promotional or referral trial.
          </li>
          <li>Referral credits stay at one month&rsquo;s list price.</li>
          <li>The discount applies before tax. The discount doesn&rsquo;t change refund terms.</li>
        </ul>
      </>
    ),
  },
  {
    id: 'payments',
    title: 'Payments from families',
    body: (
      <>
        <p>
          If you connect your own Stripe account, families can pay you through the Service (for
          example, case payments, portal balances, and payment links). These are charges on your
          Stripe account: funds settle to you, and DoveWatch deducts a platform fee of 2% of each
          payment, as shown in the Service. Your use of Stripe is also governed by Stripe&rsquo;s
          own agreements.
        </p>
        <p>
          You are the merchant for payments you take through the Service. You are responsible for
          your prices, receipts, refunds, chargebacks, and disputes, and for any fees your payment
          processor charges your account. When you refund a payment in full through the Service, the
          platform fee on it is returned. DoveWatch is not a party to the transaction between you
          and a family and does not hold those funds.
        </p>
      </>
    ),
  },
  {
    id: 'integrations',
    title: 'Third-party integrations',
    body: (
      <p>
        The Service can connect to third-party products you choose, such as QuickBooks Online and
        Stripe. When you connect one, you authorize us to exchange the data needed for the
        integration to work (for example, syncing invoices, payments, and customers to QuickBooks).
        You can disconnect an integration at any time in Settings. Third-party products are governed
        by their providers&rsquo; terms, and we are not responsible for their availability,
        accuracy, or changes to their services.
      </p>
    ),
  },
  {
    id: 'data',
    title: 'Your data',
    body: (
      <>
        <p>
          You own the data you and your users put into the Service, including information about
          cases, decedents, families, and staff (&ldquo;Customer Data&rdquo;). You grant us
          permission to host, process, and transmit Customer Data only as needed to provide, secure,
          and support the Service and as you direct through integrations, including through the
          service providers that help us run it. We do not sell Customer Data.
        </p>
        <p>
          You are responsible for having the rights and consents needed to provide Customer Data to
          us and to contact the families you serve. We protect Customer Data with administrative,
          technical, and physical safeguards appropriate to its sensitivity.
        </p>
        <p>
          A deleted case can be restored for 90 days, after which it may be archived to support
          record-retention obligations and later permanently deleted. You can export your Customer
          Data from Settings at any time, including for 30 days after a cancellation takes effect,
          during which the account is read-only. How we handle personal information is described in
          our <Link href="/privacy">Privacy Policy</Link>.
        </p>
      </>
    ),
  },
  {
    id: 'acceptable-use',
    title: 'Acceptable use',
    body: (
      <>
        <p>You agree not to:</p>
        <ul className="list-disc space-y-2 pl-6">
          <li>use the Service in violation of any law or the rights of others;</li>
          <li>upload malicious code or attempt to disrupt or overload the Service;</li>
          <li>
            try to access another customer&rsquo;s data, or probe, scan, or test the Service&rsquo;s
            security without our written permission;
          </li>
          <li>send unsolicited or misleading messages through the Service;</li>
          <li>
            resell, sublicense, or copy the Service, or reverse engineer it except where the law
            allows.
          </li>
        </ul>
        <p>We may suspend access that we reasonably believe violates this section.</p>
      </>
    ),
  },
  {
    id: 'compliance',
    title: 'Your legal and professional obligations',
    body: (
      <p>
        The Service includes tools that help with obligations such as the FTC Funeral Rule, state
        requirements, and record keeping, and some features use automated or AI-assisted processing.
        These tools support your work; they are not legal or professional advice. You remain
        responsible for your compliance and for reviewing documents, prices, and generated content
        before you rely on or share them.
      </p>
    ),
  },
  {
    id: 'ip',
    title: 'Our intellectual property',
    body: (
      <p>
        We own the Service, including its software, design, and content other than Customer Data.
        Subject to these Terms and payment of applicable fees, we grant you a non-exclusive,
        non-transferable right to use the Service for your organization&rsquo;s internal business
        during your subscription. If you send us feedback, we may use it without obligation to you.
      </p>
    ),
  },
  {
    id: 'availability',
    title: 'Availability',
    body: (
      <p>
        We work to keep the Service available and secure, but it may occasionally be unavailable for
        maintenance, updates, or reasons outside our control. Unless we agree otherwise in writing,
        we do not guarantee a specific level of uptime.
      </p>
    ),
  },
  {
    id: 'termination',
    title: 'Suspension and termination',
    body: (
      <p>
        You may close your account at any time. We may suspend or terminate access if you materially
        breach these Terms and do not fix the breach after notice, if payment remains overdue, or
        immediately where needed to protect the Service, other customers, or the law. Sections that
        by their nature should survive termination (including fees owed, your data,{' '}
        {OWNERSHIP_LINK}, disclaimers, limits of liability, and indemnity) survive.
      </p>
    ),
  },
  {
    id: 'ownership-change',
    title: 'If our ownership changes',
    body: (
      <>
        <p>
          &ldquo;Change of Ownership&rdquo; means any of these: (a) anyone other than the
          Owner-Founder obtains any equity or profits interest in {COMPANY_LEGAL_NAME}, in any
          entity that controls it, or in any affiliate or successor through which the Service is
          provided, or any right to acquire one (such as a
          SAFE, convertible note, warrant, or option), at the time it is granted or signed; (b) the
          Owner-Founder stops holding, directly or indirectly, a majority of the voting power, or
          stops controlling management; (c) a merger, or a sale of all or substantially all of the
          business or assets used to run the Service; or (d) a transfer of the Owner-Founder&rsquo;s
          interest on death, by court order, or by foreclosure. It does not include: (i) a
          conversion, reorganization, or transfer into an entity or revocable trust the
          Owner-Founder wholly owns and controls; (ii) ordinary loans or lines of credit with no
          right to equity, conversion, or a share of revenue, and the liens and covenants securing
          them, unless a lender forecloses; or (iii) a spouse&rsquo;s community-property interest
          arising by law, until it is transferred.
        </p>
        <p>
          We will email the account owner of every active account at least {NOTICE_DAYS} days
          before a Change of Ownership takes effect. If the change is not in our control (for
          example death, incapacity, a court order, or foreclosure), we will give notice as soon as
          practicable and no later than {LATE_NOTICE_DAYS} days after it takes effect.
        </p>
        <p>
          You can download your cases and documents as described in{' '}
          <a href="#data">Your data</a>. At any time from our notice until{' '}
          {CANCEL_WINDOW_DAYS} days after the later of the effective date and our notice, you may
          cancel by email to support@dovewatch.com or through our contact page. Cancellation takes effect when we receive it, and we will refund
          prepaid subscription fees for the unused part of the current billing period, with no
          early-termination fee.
        </p>
        <p>
          We will not remove or weaken this section, or the terms it relies on (the meaning of
          Owner-Founder, the download period in <a href="#data">Your data</a>, and the limit on
          assignment in <a href="#general">General</a>), for an existing customer without a written
          amendment signed by that customer that refers to this section.
        </p>
      </>
    ),
  },
  {
    id: 'disclaimers',
    title: 'Disclaimers',
    body: (
      <p>
        Except as expressly stated in these Terms, the Service is provided &ldquo;as is&rdquo; and
        &ldquo;as available,&rdquo; and we disclaim all implied warranties, including
        merchantability, fitness for a particular purpose, and non-infringement, to the fullest
        extent the law allows.
      </p>
    ),
  },
  {
    id: 'liability',
    title: 'Limitation of liability',
    body: (
      <p>
        To the fullest extent the law allows, neither party is liable for indirect, incidental,
        special, consequential, or punitive damages, or for lost profits, revenue, or data, arising
        from these Terms or the Service. Our total liability for any claim arising from these Terms
        or the Service is limited to the fees you paid us for the Service in the 12 months before
        the event giving rise to the claim. These limits do not apply where the law does not permit
        them.
      </p>
    ),
  },
  {
    id: 'indemnity',
    title: 'Indemnity',
    body: (
      <p>
        You will defend and indemnify DoveWatch against third-party claims arising from Customer
        Data, your use of the Service in violation of these Terms or the law, or payments you take
        from families, including refunds and disputes.
      </p>
    ),
  },
  {
    id: 'changes',
    title: 'Changes to these Terms',
    body: (
      <p>
        We may update these Terms. If a change is material, we will give notice through the Service
        or by email at least 30 days before it takes effect. Continuing to use the Service after
        that date means you accept the updated Terms, except as limited by {OWNERSHIP_LINK}.
      </p>
    ),
  },
  {
    id: 'general',
    title: 'General',
    body: (
      <p>
        These Terms are the entire agreement between you and DoveWatch about the Service and replace
        earlier understandings on the same subject. They are governed by the laws of the United
        States and of the State of Texas, without regard to conflict-of-law rules. If any provision
        is unenforceable, the rest remains in effect. You may not assign these Terms without our
        consent; we may assign them only to a successor to the business that agrees in writing to
        be bound by them, including {OWNERSHIP_LINK}. Failure to enforce a provision is not a
        waiver.
      </p>
    ),
  },
  {
    id: 'contact',
    title: 'Contact',
    body: (
      <p>
        Questions about these Terms can be sent through our{' '}
        <Link href="/contact">contact page</Link>.
      </p>
    ),
  },
];

export default function TermsPage() {
  return <LegalDocument title="Terms of Service" lastUpdated={LAST_UPDATED} sections={SECTIONS} />;
}
