import { render, screen, within } from '@testing-library/react';
import { Footer } from '@/components/footer';
import { TRADEMARK_OWNER } from '@/lib/seo';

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
    expect(screen.getByRole('link', { name: 'About' })).toHaveAttribute('href', '/about');
    expect(screen.getByRole('link', { name: 'Pricing' })).toHaveAttribute('href', '/pricing');
    expect(screen.getByRole('link', { name: 'Contact' })).toHaveAttribute('href', '/contact');
    expect(screen.getByRole('link', { name: 'Security' })).toHaveAttribute('href', '/security');
    expect(screen.getByRole('link', { name: 'Terms' })).toHaveAttribute('href', '/terms');
    expect(screen.getByRole('link', { name: 'Privacy' })).toHaveAttribute('href', '/privacy');
  });

  // Law 29: first of the legal links, each a 44px target (py-3 on a 20px line).
  it('puts Your data first among the legal links', () => {
    render(<Footer />);

    const links = within(screen.getByRole('navigation', { name: 'Legal' })).getAllByRole('link');
    expect(links.map((link) => link.textContent)).toEqual(['Your data', 'Security', 'Terms', 'Privacy']);
    expect(links[0]).toHaveAttribute('href', '/your-data');
    for (const link of links) expect(link.className).toMatch(/\bpy-3\b/);
    expect(screen.getByRole('navigation', { name: 'Legal' }).className).toMatch(/\bleading-5\b/);
  });

  it('links vendors to the app\'s Contractor Network join page', () => {
    render(<Footer />);

    expect(screen.getByRole('link', { name: 'For vendors' })).toHaveAttribute(
      'href',
      expect.stringMatching(/\/network-contractors\/join$/),
    );
  });

  // ADR-12: "DoveWatch™" once in the footer, never ®, and the owner line only
  // once the legal entity is set in src/lib/seo.ts.
  it('shows DoveWatch™ exactly once in the copyright line', () => {
    const { container } = render(<Footer />);

    expect(screen.getByText(/DoveWatch™\. All rights reserved\./)).toBeInTheDocument();
    expect(container.textContent?.split('DoveWatch™').length).toBe(2);
    expect(container.textContent).not.toContain('®');
  });

  it('hides the trademark-owner line when the owner is empty or blank', () => {
    const { rerender } = render(<Footer trademarkOwner="" />);
    expect(screen.queryByText(/is a trademark of/)).not.toBeInTheDocument();

    rerender(<Footer trademarkOwner="   " />);
    expect(screen.queryByText(/is a trademark of/)).not.toBeInTheDocument();
  });

  it('shows the trademark-owner line once an owner is set', () => {
    render(<Footer trademarkOwner="Example Holdings LLC" />);

    expect(screen.getByText('DoveWatch is a trademark of Example Holdings LLC.')).toBeInTheDocument();
  });

  it('follows TRADEMARK_OWNER by default (the line shows only when it is non-empty)', () => {
    render(<Footer />);

    expect(screen.queryAllByText(/is a trademark of/)).toHaveLength(TRADEMARK_OWNER.trim() ? 1 : 0);
  });
});
