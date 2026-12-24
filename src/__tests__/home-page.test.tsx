import { render, screen, within } from '@testing-library/react';
import HomePage from '@/app/page';

describe('HomePage', () => {
  it('leads with never missing a step', () => {
    render(<HomePage />);

    expect(
      screen.getByRole('heading', { level: 1, name: 'Never miss a step in a service again.' }),
    ).toBeInTheDocument();
    expect(screen.getByText(/signed off\s+by your funeral director with a reason/)).toBeInTheDocument();
  });

  it('shows the checklist, veterans and published price cards, in that order', () => {
    render(<HomePage />);

    const cardHeadings = screen
      .getAllByRole('heading', { level: 2 })
      .map((heading) => heading.textContent)
      .slice(0, 3);
    expect(cardHeadings).toEqual([
      'Every required step, done',
      'Veterans handled properly',
      'Your prices, published',
    ]);
    expect(screen.getByText(/Only a funeral director can sign one off/)).toBeInTheDocument();
    expect(screen.getByText(/VA steps are added to its checklist/)).toBeInTheDocument();
  });

  it('no longer leads with a feature list', () => {
    const { container } = render(<HomePage />);

    expect(container.textContent).not.toMatch(/grief follow-up/i);
    expect(container.textContent).not.toMatch(/state rules|texas/i);
  });

  it('says nothing closes half-done and points questions to the contact page', () => {
    render(<HomePage />);

    expect(screen.getByRole('heading', { name: 'Nothing closes half-done' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Talk to us' })).toHaveAttribute('href', '/contact');
  });

  it('links the primary CTA to the pricing page, with no competing Get Started CTA', () => {
    render(<HomePage />);

    expect(screen.getByRole('link', { name: 'See Pricing' })).toHaveAttribute('href', '/pricing');
    expect(screen.queryByRole('link', { name: 'Get Started' })).not.toBeInTheDocument();
  });

  it('offers the 2-minute tour as a secondary CTA', () => {
    render(<HomePage />);

    expect(screen.getByRole('link', { name: 'Take the 2-minute tour' })).toHaveAttribute('href', '/tour');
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
    expect(screen.getByRole('heading', { name: 'Your prices, published' })).toBeInTheDocument();
  });
});
