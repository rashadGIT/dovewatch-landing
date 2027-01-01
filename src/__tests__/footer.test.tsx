import { render, screen } from '@testing-library/react';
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
    expect(screen.getByRole('link', { name: 'Switching to DoveWatch' })).toHaveAttribute(
      'href',
      '/switching',
    );
    expect(screen.getByRole('link', { name: 'About' })).toHaveAttribute('href', '/about');
    expect(screen.getByRole('link', { name: 'Pricing' })).toHaveAttribute('href', '/pricing');
    expect(screen.getByRole('link', { name: 'Contact' })).toHaveAttribute('href', '/contact');
    expect(screen.getByRole('link', { name: 'Security' })).toHaveAttribute('href', '/security');
    expect(screen.getByRole('link', { name: 'Terms' })).toHaveAttribute('href', '/terms');
    expect(screen.getByRole('link', { name: 'Privacy' })).toHaveAttribute('href', '/privacy');
  });

  it('keeps the main links and the legal links in two rows, both at body-small size', () => {
    render(<Footer />);

    const main = screen.getByRole('navigation', { name: 'Footer' });
    const legal = screen.getByRole('navigation', { name: 'Legal' });
    const secondRow = legal.parentElement!;
    expect(secondRow).toHaveClass('border-t', 'pt-4', 'lg:flex-row');
    expect(secondRow).toHaveTextContent('All rights reserved.');
    expect(secondRow).not.toContainElement(main);
    expect(main).toHaveClass('flex-wrap', 'lg:justify-start');
    expect(legal).toHaveClass('text-sm');
    expect(legal).not.toHaveClass('text-xs');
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
