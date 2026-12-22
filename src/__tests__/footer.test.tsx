import { render, screen } from '@testing-library/react';
import { Footer } from '@/components/footer';

describe('Footer', () => {
  it('renders the current year in the copyright line', () => {
    render(<Footer />);

    expect(screen.getByText(new RegExp(String(new Date().getFullYear())))).toBeInTheDocument();
  });

  it('renders nav links to every page', () => {
    render(<Footer />);

    expect(screen.getByRole('link', { name: 'Features' })).toHaveAttribute('href', '/features');
    expect(screen.getByRole('link', { name: 'Why DoveWatch' })).toHaveAttribute(
      'href',
      '/why-dovewatch',
    );
    expect(screen.getByRole('link', { name: 'Pricing' })).toHaveAttribute('href', '/pricing');
    expect(screen.getByRole('link', { name: 'Contact' })).toHaveAttribute('href', '/contact');
    expect(screen.getByRole('link', { name: 'Security' })).toHaveAttribute('href', '/security');
    expect(screen.getByRole('link', { name: 'Terms' })).toHaveAttribute('href', '/terms');
    expect(screen.getByRole('link', { name: 'Privacy' })).toHaveAttribute('href', '/privacy');
  });

  it('links vendors to the app\'s Contractor Network join page', () => {
    render(<Footer />);

    expect(screen.getByRole('link', { name: 'For vendors' })).toHaveAttribute(
      'href',
      expect.stringMatching(/\/network-contractors\/join$/),
    );
  });
});
