import { render, screen, within } from '@testing-library/react';
import HomePage from '@/app/page';

describe('HomePage', () => {
  it('renders the hero heading', () => {
    render(<HomePage />);

    expect(
      screen.getByRole('heading', { name: /Funeral home operations/i }),
    ).toBeInTheDocument();
  });

  it('links the primary CTA to the pricing page, with no competing Get Started CTA', () => {
    render(<HomePage />);

    expect(screen.getByRole('link', { name: 'See Pricing' })).toHaveAttribute('href', '/pricing');
    expect(screen.queryByRole('link', { name: 'Get Started' })).not.toBeInTheDocument();
  });

  it('shows the price transparency section with a sample price list', () => {
    render(<HomePage />);

    expect(screen.getByRole('heading', { name: 'Your prices, in the open' })).toBeInTheDocument();
    expect(screen.getByText(/A public price list page for your home/)).toBeInTheDocument();
    expect(screen.getByText(/dated and kept/)).toBeInTheDocument();
    expect(screen.getByText(/cash advance items get their own labels/)).toBeInTheDocument();

    const sample = screen.getByRole('group', { name: 'Sample price list' });
    expect(within(sample).getByText('Non-declinable')).toBeInTheDocument();
    expect(within(sample).getByText('$1,995')).toBeInTheDocument();
    expect(
      within(sample).getByRole('heading', { name: 'Cash Advance Items' }),
    ).toBeInTheDocument();
    expect(within(sample).getByText('Charges we pay to others on your behalf.')).toBeInTheDocument();
  });

  it('makes no compliance claims', () => {
    const { container } = render(<HomePage />);

    expect(container.textContent).not.toMatch(/complian/i);
    expect(screen.getByRole('heading', { name: 'General Price List, online' })).toBeInTheDocument();
  });
});
