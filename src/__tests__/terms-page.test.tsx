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
