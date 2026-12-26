import { render, screen, within } from '@testing-library/react';
import TermsPage, { metadata } from '@/app/terms/page';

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
      'The discount applies before tax. Refund terms are unchanged.',
    ]) {
      expect(text).toContain(rule);
    }
    expect(text).not.toMatch(/locked in|price lock|founders’ call|quarterly/i);
    expect(within(section).getByRole('link', { name: /Trials, subscriptions, and billing/ })).toHaveAttribute(
      'href',
      '#billing',
    );
  });

  it('says records are kept after the read-only days until the home asks for deletion (Law 11)', () => {
    const { container } = render(<TermsPage />);

    const text = (container.textContent ?? '').replace(/\s+/g, ' ');
    expect(text).toContain(
      'After the 30 read-only days, the account is locked, but any funeral director on the account can still sign in to download Customer Data. We keep Customer Data until you ask us to delete it. Deleted Customer Data then follows the deleted-case schedule above, subject to any legal hold.',
    );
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
