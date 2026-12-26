import { render, screen } from '@testing-library/react';
import PrivacyPage, { metadata } from '@/app/privacy/page';

describe('Privacy Policy page', () => {
  it('renders the title, date, and a table of contents', () => {
    render(<PrivacyPage />);

    expect(screen.getByRole('heading', { level: 1, name: 'Privacy Policy' })).toBeInTheDocument();
    expect(screen.getByText(/^Last updated /)).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'On this page' })).toBeInTheDocument();
  });

  it('covers the application, not just the marketing site', () => {
    render(<PrivacyPage />);

    for (const name of [
      /Information we collect/,
      /QuickBooks, Stripe, and other integrations/,
      /AI-assisted features/,
      /How we share information/,
      /Retention/,
      /Cookies and analytics/,
    ]) {
      expect(screen.getByRole('heading', { level: 2, name })).toBeInTheDocument();
    }
  });

  it('says how QuickBooks data is used and removed on disconnect', () => {
    render(<PrivacyPage />);

    expect(
      screen.getByText(/use it only to sync the records the funeral home/),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/we delete the stored tokens\s+and revoke the authorization with Intuit/),
    ).toBeInTheDocument();
  });

  it('keeps the analytics consent statement the cookie banner links to', () => {
    render(<PrivacyPage />);

    expect(
      screen.getByText(/only\s+load analytics cookies after you accept them/),
    ).toBeInTheDocument();
  });

  it('links to the terms of service and sets a canonical URL', () => {
    render(<PrivacyPage />);

    expect(screen.getByRole('link', { name: 'Terms of Service' })).toHaveAttribute(
      'href',
      '/terms',
    );
    expect(metadata.alternates?.canonical).toBe('/privacy');
  });

  it('lists the hardest-part answer under website contact forms', () => {
    render(<PrivacyPage />);

    expect(
      screen.getByText(/the hardest part of running your funeral home, if you pick one/),
    ).toBeInTheDocument();
  });

  it('names the role under website contact forms', () => {
    render(<PrivacyPage />);

    expect(screen.getByText(/funeral home, your role, message/)).toBeInTheDocument();
  });
});
