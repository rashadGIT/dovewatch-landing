import { render, screen } from '@testing-library/react';
import SecurityPage, { metadata } from '@/app/security/page';

describe('Security & Trust page', () => {
  it('renders the title and one section per topic', () => {
    render(<SecurityPage />);

    expect(
      screen.getByRole('heading', { level: 1, name: 'Security & Trust' }),
    ).toBeInTheDocument();
    for (const name of [
      'Encryption',
      'Each home’s data is kept separate',
      'Sign-in',
      'Audit trail',
      'Backups',
      'Hosting',
      'Families',
      'Deleted cases',
      'Questions or a security concern?',
    ]) {
      expect(screen.getByRole('heading', { level: 2, name })).toBeInTheDocument();
    }
  });

  it('gives the support address and links to the privacy policy', () => {
    render(<SecurityPage />);

    expect(screen.getByRole('link', { name: 'support@dovewatch.com' })).toHaveAttribute(
      'href',
      'mailto:support@dovewatch.com',
    );
    expect(screen.getByRole('link', { name: 'Privacy Policy' })).toHaveAttribute(
      'href',
      '/privacy',
    );
  });

  it('never makes claims we cannot back up', () => {
    const { container } = render(<SecurityPage />);
    const text = container.textContent ?? '';

    expect(text).not.toMatch(/SOC 2|SOC2|HIPAA|certified|certification|penetration|pen test|custody|uptime|99\./i);
    expect(text).not.toMatch(/one region|single region|only in/i);
    // Checked against the code 2026-12-20: these absolutes are not true.
    expect(text).not.toMatch(/every query|all records can be|deleted records can be/i);
  });

  it('sets a canonical URL and a title', () => {
    expect(metadata.alternates?.canonical).toBe('/security');
    expect(metadata.title).toBe('Security & Trust');
  });
});
