import { render, screen, waitFor, within } from '@testing-library/react';
import HomePage from '@/app/page';
import { resetPlansCache } from '@/lib/plans-api';
import { resetFoundingOfferCache } from '@/lib/founding-offer-api';

const PLANS = [
  { tier: 'starter', label: 'Starter', priceCents: 9900, seatLimit: 5, trialDays: 14 },
  { tier: 'growth', label: 'Growth', priceCents: 24900, seatLimit: 15, popular: true, trialDays: 14 },
];

describe('HomePage', () => {
  beforeEach(() => {
    resetPlansCache();
    resetFoundingOfferCache();
    global.fetch = jest.fn().mockResolvedValue({ ok: true, json: async () => PLANS } as Response);
  });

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

  it('backs the promise with independence, below the fold, linking to About (Law 20)', () => {
    render(<HomePage />);

    const section = screen.getByTestId('independence');
    expect(within(section).getByRole('heading', { level: 2, name: 'Independent, like you' })).toBeInTheDocument();
    expect(section).toHaveTextContent('Founder-owned, with no outside investors.');
    expect(section).toHaveTextContent("We don't sell insurance, caskets or preneed contracts");
    expect(within(section).getByRole('link', { name: /How we're owned/ })).toHaveAttribute('href', '/about');
    // Not the headline: the hero still leads with the checklist.
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Never miss a step');
  });

  it('says nothing closes half-done', () => {
    render(<HomePage />);

    expect(screen.getByRole('heading', { name: 'Nothing closes half-done' })).toBeInTheDocument();
  });

  function placement(container: HTMLElement, name: string) {
    const el = container.querySelector<HTMLElement>(`[data-placement="${name}"]`);
    if (!el) throw new Error(`no ${name} placement`);
    return within(el);
  }

  it('asks for the trial in the hero and at the end, same tab, no Get Started', async () => {
    const { container } = render(<HomePage />);

    for (const name of ['hero', 'home_end']) {
      const trial = placement(container, name).getByRole('link', { name: 'Start your free trial' });
      expect(trial).toHaveAttribute('href', 'https://app.dovewatch.com/signup/plan');
      expect(trial).not.toHaveAttribute('target');
      expect(
        placement(container, name).getByRole('link', { name: 'Get a 15-minute walkthrough' }),
      ).toHaveAttribute('href', '/contact?topic=walkthrough');
    }
    expect(screen.queryByRole('link', { name: 'Get Started' })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'See Pricing' })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Talk to Sales' })).not.toBeInTheDocument();
    expect(await screen.findAllByText('We ask for a card to start.', { exact: false })).toHaveLength(2);
  });

  it('shows the price from the plans API and the honest card line, with one request', async () => {
    render(<HomePage />);

    expect(await screen.findAllByRole('link', { name: '$99 a month' })).toHaveLength(2);
    expect(screen.getAllByText(/14 days free/)).toHaveLength(2);
    expect(
      screen.getAllByText('We ask for a card to start. Cancel within the 14 days and you pay nothing.'),
    ).toHaveLength(2);
    const planCalls = (global.fetch as jest.Mock).mock.calls.filter(([url]) =>
      String(url).endsWith('/signup/plans'),
    );
    expect(planCalls).toHaveLength(1);
  });

  it('shows the founding band under the hero when the offer is open', async () => {
    global.fetch = jest.fn((url: string) =>
      Promise.resolve({
        ok: true,
        json: async () =>
          url.endsWith('/founding-offer')
            ? { active: true, cap: 25, open: 25, claimed: 0, endsAt: '2099-07-01T04:59:00Z', percentOff: 25 }
            : PLANS,
      } as Response),
    ) as jest.Mock;
    render(<HomePage />);

    expect(await screen.findByTestId('founding-offer')).toHaveTextContent(
      'Limited to the first 25 homes',
    );
  });

  it('shows no founding band when the offer is closed', async () => {
    global.fetch = jest.fn((url: string) =>
      Promise.resolve({
        ok: true,
        json: async () =>
          url.endsWith('/founding-offer')
            ? { active: false, cap: 25, open: 25, claimed: 0, endsAt: '2099-07-01T04:59:00Z', percentOff: 25 }
            : PLANS,
      } as Response),
    ) as jest.Mock;
    render(<HomePage />);

    expect(await screen.findAllByRole('link', { name: '$99 a month' })).toHaveLength(2);
    // Plans, the founding offer and the home page's quotes.
    await waitFor(() => expect(global.fetch).toHaveBeenCalledTimes(3));
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(screen.queryByTestId('founding-offer')).not.toBeInTheDocument();
  });

  it('keeps the tour link last in the hero and closes with the ready band', () => {
    const { container } = render(<HomePage />);

    const tour = placement(container, 'hero').getByRole('link', { name: 'or take the 2-minute tour' });
    expect(tour).toHaveAttribute('href', '/tour');
    expect(screen.getByRole('heading', { level: 2, name: 'Ready when you are.' })).toBeInTheDocument();
    expect(screen.getByText('Every required step, checked before a case closes.')).toBeInTheDocument();
    expect(container.textContent).not.toMatch(/no credit card|we'll email you/i);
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
