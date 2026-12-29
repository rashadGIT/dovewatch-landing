import type { Metadata } from 'next';
import Link from 'next/link';
import { LegalDocument, type LegalSection } from '@/components/legal-document';

export const metadata: Metadata = {
  title: 'Terms of Service',
  description:
    'The terms that govern a funeral home’s use of DoveWatch, including subscriptions, payments, integrations, and customer data.',
  alternates: { canonical: '/terms' },
};

const LAST_UPDATED = 'December 28, 2026';

// Draft terms written from how the product actually works (billing,
// Stripe Connect, QuickBooks, retention). Have counsel review before relying
// on them; the governing-law clause in particular is deliberately general.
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
          and &ldquo;us&rdquo; refer to the provider of the Service. &ldquo;Customer&rdquo; and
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
          (or, for a plan managed by DoveWatch, by contacting us); cancellation takes effect at the
          end of the current billing period, and fees already paid are not refunded for partial
          periods except where the law requires.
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
            It ends when a cancellation takes effect, at the end of the current billing period, and
            isn&rsquo;t restored if you subscribe again later.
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
          <li>The discount applies before tax. Refund terms are unchanged.</li>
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
          during which the account is read-only. After the 30 read-only days, the account is
          locked, but any funeral director on the account can still sign in to download Customer
          Data. We keep Customer Data until you ask us to delete it. Deleted Customer Data then
          follows the deleted-case schedule above, subject to any legal hold. How we handle
          personal information is described in our <Link href="/privacy">Privacy Policy</Link>.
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
        by their nature should survive termination (including fees owed, your data, disclaimers,
        limits of liability, and indemnity) survive.
      </p>
    ),
  },
  {
    // Law 29. The exact text is pinned by terms-page.test.tsx and matches
    // docs/legal/law29-wind-down.md. HELD for counsel.
    id: 'closing',
    title: 'If we stop providing the Service',
    body: (
      <p>
        If we decide to stop providing the Service, we will email the account owner and every funeral
        director on each account at least 90 days before accounts become read-only (the
        &ldquo;Closing Date&rdquo;). From the date of that notice, we may stop new sign-ups, plan
        changes and offers, including the founding discount offer; a founding discount already
        claimed lasts until the subscription ends. Unused referral credits end on the Closing Date
        and aren&rsquo;t paid out. Until the Closing Date, the Service continues under these Terms,
        and we will not charge fees for any period after it; we will refund prepaid fees for any
        period after the Closing Date. From the Closing Date until at least 12 months after it, each
        account whose Customer Data we still hold will be available read-only so you can view and
        export it. This includes accounts that were cancelled. It does not include accounts deleted
        at the customer&rsquo;s request or suspended or terminated under{' '}
        <a href="#termination">Suspension and termination</a>. When that period ends, we will delete
        Customer Data as described in our <Link href="/privacy#retention">Privacy Policy</Link>,
        except records we must keep longer under law or a retention lock described there. If events
        outside our reasonable control, such as insolvency or the death or incapacity of our
        Owner-Founder, prevent this notice, we will give as much notice and export time as we
        reasonably can. This section binds any successor or assignee, and we will not change it to
        shorten these periods for existing customers.
      </p>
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
        that date means you accept the updated Terms.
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
        States and of the state in which DoveWatch is organized, without regard to conflict-of-law
        rules. If any provision is unenforceable, the rest remains in effect. You may not assign
        these Terms without our consent; we may assign them in connection with a merger,
        acquisition, or sale of assets. Failure to enforce a provision is not a waiver.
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
