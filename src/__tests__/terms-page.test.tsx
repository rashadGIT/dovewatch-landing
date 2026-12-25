import { render, screen, within } from '@testing-library/react';
import TermsPage, { metadata } from '@/app/terms/page';
import {
  CANCEL_WINDOW_DAYS,
  LATE_NOTICE_DAYS,
  NOTICE_DAYS,
  OWNER_FOUNDER_AS_OF,
} from '@/lib/ownership';

function textOf(el: Element | null) {
  return (el?.textContent ?? '').replace(/\s+/g, ' ');
}

describe('Terms of Service page', () => {
  it('renders the title and a last-updated date', () => {
    render(<TermsPage />);

    expect(screen.getByRole('heading', { level: 1, name: 'Terms of Service' })).toBeInTheDocument();
    expect(screen.getByText(/^Last updated /)).toBeInTheDocument();
  });

  it('links every table-of-contents entry to a section heading on the page', () => {
    const { container } = render(<TermsPage />);

    const toc = screen.getByRole('navigation', { name: 'On this page' });
    const links = within(toc).getAllByRole('link');
    expect(links.length).toBeGreaterThan(10);

    for (const link of links) {
      const id = link.getAttribute('href')!.slice(1);
      const section = container.querySelector(`section#${id}`);
      expect(section).not.toBeNull();
      expect(within(section as HTMLElement).getByRole('heading', { level: 2 })).toHaveTextContent(
        link.textContent!,
      );
    }
  });

  it('includes billing, payments, integrations, data, and liability sections', () => {
    render(<TermsPage />);

    for (const name of [
      /Trials, subscriptions, and billing/,
      /Payments from families/,
      /Third-party integrations/,
      /Your data/,
      /Limitation of liability/,
    ]) {
      expect(screen.getByRole('heading', { level: 2, name })).toBeInTheDocument();
    }
    expect(screen.getByText(/QuickBooks Online and\s+Stripe/)).toBeInTheDocument();
    expect(screen.getByText(/platform fee of 2%/)).toBeInTheDocument();
  });

  it('explains the founding discount right after billing, with every rule', () => {
    const { container } = render(<TermsPage />);

    const headings = screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent);
    const billing = headings.findIndex((h) => /Trials, subscriptions, and billing/.test(h!));
    expect(headings[billing + 1]).toMatch(/Founding discount/);

    const section = container.querySelector('section#founding-discount') as HTMLElement;
    const text = section.textContent!.replace(/\s+/g, ' ');
    for (const rule of [
      'We offer the founding discount to the first 25 homes that claim a spot.',
      'June 30, 2027 at 11:59 pm Central',
      '25% of your Starter or Growth plan’s then-current list price',
      'the 25% stays the same',
      'It follows plan changes',
      'It ends when a cancellation takes effect',
      'Spots held by trials that end without a payment reopen while the offer is still running.',
      '“Paid” means a billed invoice, even one covered by referral credit.',
      'It doesn’t combine with discount codes. It can be used with a trial-length offer, such as a longer promotional or referral trial.',
      'Once the offer closes it isn’t extended or reopened.',
      'It applies to self-service Starter and Growth plans, not to plans managed by DoveWatch.',
      'Referral credits stay at one month’s list price.',
      'The discount applies before tax. The discount doesn’t change refund terms.',
      'It ends when a cancellation takes effect, and isn’t restored if you subscribe again later.',
    ]) {
      expect(text).toContain(rule);
    }
    expect(text).not.toMatch(/locked in|price lock|founders’ call|quarterly/i);
    expect(within(section).getByRole('link', { name: /Trials, subscriptions, and billing/ })).toHaveAttribute(
      'href',
      '#billing',
    );
  });

  describe('If our ownership changes (Law 20)', () => {
    it('names AutoMagicLy LLC and fixes the Owner-Founder to one date', () => {
      const { container } = render(<TermsPage />);

      const agreement = textOf(container.querySelector('section#agreement'));
      expect(agreement).toContain(
        '“DoveWatch,” “we,” and “us” refer to AutoMagicLy LLC, a Texas limited liability company that provides the Service.',
      );
      expect(agreement).toContain(
        '“Owner-Founder” means the individual who was the sole member of AutoMagicLy LLC on December 25, 2026.',
      );
      // Pinned: re-accepting updated Terms must never move this date.
      expect(OWNER_FOUNDER_AS_OF).toBe('2026-12-25');
    });

    it('sits right after Suspension and termination', () => {
      render(<TermsPage />);

      const headings = screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent);
      const termination = headings.findIndex((h) => /Suspension and termination/.test(h!));
      expect(headings[termination + 1]).toMatch(/^\d+\. If our ownership changes$/);
    });

    it('defines a Change of Ownership with the right triggers and carve-outs', () => {
      const { container } = render(<TermsPage />);

      const text = textOf(container.querySelector('section#ownership-change'));
      for (const part of [
        'anyone other than the Owner-Founder obtains any equity or profits interest in AutoMagicLy LLC, in any entity that controls it, or in any affiliate or successor through which the Service is provided',
        'such as a SAFE, convertible note, warrant, or option), at the time it is granted or signed',
        'stops holding, directly or indirectly, a majority of the voting power',
        'a sale of all or substantially all of the business or assets used to run the Service',
        'on death, by court order, or by foreclosure',
        'transfer into an entity or revocable trust the Owner-Founder wholly owns and controls',
        'ordinary loans or lines of credit with no right to equity, conversion, or a share of revenue',
        'unless a lender forecloses',
        'community-property interest arising by law, until it is transferred',
      ]) {
        expect(text).toContain(part);
      }
    });

    it('uses the shared numbers for notice, late notice and the cancel window', () => {
      const { container } = render(<TermsPage />);

      const text = textOf(container.querySelector('section#ownership-change'));
      expect([NOTICE_DAYS, LATE_NOTICE_DAYS, CANCEL_WINDOW_DAYS]).toEqual([60, 10, 90]);
      expect(text).toContain(`at least ${NOTICE_DAYS} days before a Change of Ownership takes effect`);
      expect(text).toContain(`no later than ${LATE_NOTICE_DAYS} days after it takes effect`);
      expect(text).toContain(`At any time from our notice until ${CANCEL_WINDOW_DAYS} days after the later of the effective date and our notice`);
      expect(text).toContain('cancel by email to support@dovewatch.com or through our contact page');
      expect(text).toContain('Cancellation takes effect when we receive it');
      expect(text).toContain('refund prepaid subscription fees for the unused part of the current billing period');
      expect(text).toContain('You can download your cases and documents as described in Your data');
      expect(text).toContain('We will not remove or weaken this section, or the terms it relies on');
      expect(text).toContain('without a written amendment signed by that customer that refers to this section');
      // Owning shares in a supplier (say, a hosting company) is not a trigger.
      expect(text).not.toContain('provides the Service, or any right');
    });

    it('is cross-referenced from billing, termination, changes and general', () => {
      const { container } = render(<TermsPage />);

      for (const id of ['billing', 'termination', 'changes', 'general']) {
        const section = container.querySelector(`section#${id}`) as HTMLElement;
        expect(within(section).getByRole('link', { name: 'If our ownership changes' })).toHaveAttribute(
          'href',
          '#ownership-change',
        );
      }
      expect(textOf(container.querySelector('section#billing'))).toContain(
        'Except as stated in If our ownership changes, cancellation takes effect at the end of the current billing period',
      );
      const general = textOf(container.querySelector('section#general'));
      expect(general).toContain('the laws of the United States and of the State of Texas');
      expect(general).toContain('we may assign them only to a successor to the business that agrees in writing');
      expect(general).not.toContain('in connection with a merger');
    });

    it('never ships next to the old founding-discount refund wording', () => {
      const { container } = render(<TermsPage />);

      expect(container.querySelector('#ownership-change')).not.toBeNull();
      expect(screen.queryByText(/Refund terms are unchanged/)).toBeNull();
      expect(screen.queryByText(/at the end of the current billing period, and isn/)).toBeNull();
    });
  });

  it('links to the privacy policy and the contact page', () => {
    render(<TermsPage />);

    expect(screen.getByRole('link', { name: 'Privacy Policy' })).toHaveAttribute(
      'href',
      '/privacy',
    );
    for (const link of screen.getAllByRole('link', { name: 'contact page' })) {
      expect(link).toHaveAttribute('href', '/contact');
    }
  });

  it('sets a canonical URL for /terms', () => {
    expect(metadata.alternates?.canonical).toBe('/terms');
  });
});
