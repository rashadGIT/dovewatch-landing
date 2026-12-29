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

  it('says records are kept after the read-only days until the home asks for deletion (Law 11)', () => {
    const { container } = render(<PrivacyPage />);

    const text = (container.textContent ?? '').replace(/\s+/g, ' ');
    expect(text).toContain(
      'After the 30 read-only days, the account is locked, but any funeral director on the account can still sign in to download Customer Data. We keep Customer Data until you ask us to delete it. Deleted Customer Data then follows the deleted-case schedule above, subject to any legal hold.',
    );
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

  it('says what happens to records and backups if DoveWatch closes (Law 29)', () => {
    const { container } = render(<PrivacyPage />);

    const text = (container.querySelector('section#retention')!.textContent ?? '').replace(/\s+/g, ' ');
    expect(text).toContain('Backups are kept for 35 days and then overwritten.');
    expect(text).not.toContain('limited period');
    expect(text).toContain(
      'If DoveWatch closes, accounts stay available read-only for 12 months after the Closing Date (defined in our Terms). Within 30 days after that period ends we delete Customer Data, and backups are erased within 35 days after that. Custody audit logs are kept sealed until their retention period (10 years) ends.',
    );
    expect(text).not.toContain('then deleted');
  });
});
