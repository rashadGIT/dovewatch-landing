import { render, screen, waitForElementToBeRemoved } from '@testing-library/react';
import { StartingPrice } from '@/components/starting-price';
import { resetPlansCache } from '@/lib/plans-api';

const LINE_2 = 'We ask for a card to start. Cancel within the 14 days and you pay nothing.';

function respondWith(plans: unknown) {
  global.fetch = jest.fn().mockResolvedValue({ ok: true, json: async () => plans } as Response);
}

describe('StartingPrice', () => {
  beforeEach(() => resetPlansCache());

  it('shows the lowest price with a comma, linked to /pricing, and both lines', async () => {
    respondWith([
      { tier: 'growth', label: 'Growth', priceCents: 249000, seatLimit: 15, trialDays: 14 },
      { tier: 'starter', label: 'Starter', priceCents: 129900, seatLimit: 5, trialDays: 14 },
    ]);
    render(<StartingPrice />);

    const link = await screen.findByRole('link', { name: '$1,299 a month' });
    expect(link).toHaveAttribute('href', '/pricing');
    expect(screen.getByTestId('starting-price')).toHaveTextContent(
      'From $1,299 a month · 14 days free · No setup fee',
    );
    expect(screen.getByText(LINE_2)).toBeInTheDocument();
  });

  it('uses trialDays from the API', async () => {
    respondWith([{ tier: 'starter', label: 'Starter', priceCents: 9900, seatLimit: 5, trialDays: 21 }]);
    render(<StartingPrice />);
    expect(
      await screen.findByText('We ask for a card to start. Cancel within the 21 days and you pay nothing.'),
    ).toBeInTheDocument();
    expect(screen.getByText(/21 days free/)).toBeInTheDocument();
  });

  it('falls back to 14 days when the API sends no trialDays', async () => {
    respondWith([{ tier: 'starter', label: 'Starter', priceCents: 9900, seatLimit: 5 }]);
    render(<StartingPrice />);
    expect(await screen.findByText(LINE_2)).toBeInTheDocument();
    expect(screen.getByText(/14 days free/)).toBeInTheDocument();
  });

  it('reserves the wrapped height while loading', () => {
    global.fetch = jest.fn().mockReturnValue(new Promise(() => {}));
    render(<StartingPrice />);
    const reserved = screen.getByTestId('starting-price-loading');
    expect(reserved.className).toMatch(/min-h-20/);
    expect(reserved.className).toMatch(/sm:min-h-11/);
    expect(screen.queryByText(/\$/)).not.toBeInTheDocument();
  });

  it('never shows a price on error, and still states the card line', async () => {
    global.fetch = jest.fn().mockRejectedValue(new Error('down'));
    render(<StartingPrice />);
    expect(await screen.findByText(LINE_2)).toBeInTheDocument();
    expect(screen.getByTestId('starting-price')).toHaveTextContent('14 days free · No setup fee');
    expect(screen.queryByText(/\$/)).not.toBeInTheDocument();
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });

  // Law 29: no plans means nothing is on sale, so no trial or price copy.
  it.each([
    ['an empty plan list', []],
    ['a body that is not a list', { closed: true }],
  ])('renders nothing for %s', async (_label, body) => {
    respondWith(body);
    const { container } = render(<StartingPrice />);
    await waitForElementToBeRemoved(() => screen.queryByTestId('starting-price-loading'));
    expect(container).toBeEmptyDOMElement();
  });

  it('never claims there is no card or that we will email', async () => {
    respondWith([{ tier: 'starter', label: 'Starter', priceCents: 9900, seatLimit: 5 }]);
    const { container } = render(<StartingPrice />);
    await screen.findByText(LINE_2);
    expect(container.textContent).not.toMatch(/no credit card|no card|email you/i);
  });
});
