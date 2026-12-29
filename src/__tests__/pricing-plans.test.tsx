import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { PricingPlans, PricingTrialNote } from '@/components/pricing-plans';
import { appLinks } from '@/lib/app-links';
import { resetPlansCache } from '@/lib/plans-api';
import { trackEvent } from '@/lib/analytics';
import { TRIAL_RECORDS_LINE } from '@/lib/records-copy';

jest.mock('@/lib/analytics', () => ({ trackEvent: jest.fn() }));

describe('PricingPlans', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    resetPlansCache();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('renders fetched plans with links to signup, plus a static Enterprise card', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => [
        { tier: 'starter', label: 'Starter', priceCents: 9900, seatLimit: 5 },
        { tier: 'growth', label: 'Growth', priceCents: 24900, seatLimit: 15, popular: true },
      ],
    } as Response);

    render(<PricingPlans />);

    await waitFor(() => screen.getByText('$99'));

    const starter = screen.getByRole('link', { name: 'Start free trial on Starter' });
    expect(starter).toHaveAttribute('href', appLinks.planSignup('starter'));
    expect(starter).not.toHaveAttribute('target');
    // The visible label is "Start free trial"; the plan name is for screen readers only.
    expect(starter.querySelector('.sr-only')).toHaveTextContent(/^\s*on Starter$/);
    expect(screen.getByRole('link', { name: 'Start free trial on Growth' })).toHaveAttribute(
      'href',
      appLinks.planSignup('growth'),
    );
    expect(screen.getByText('Most popular')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Contact Sales' })).toHaveAttribute('href', '/contact');
  });

  it('puts the records line right under each plan card\'s Start free trial button', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => [
        { tier: 'starter', label: 'Starter', priceCents: 9900, seatLimit: 5 },
        { tier: 'growth', label: 'Growth', priceCents: 24900, seatLimit: 15, popular: true },
      ],
    } as Response);

    render(<PricingPlans />);

    const lines = await screen.findAllByTestId('trial-records-line');
    expect(lines).toHaveLength(2);
    for (const tier of ['Starter', 'Growth']) {
      const button = screen.getByRole('link', { name: `Start free trial on ${tier}` });
      const line = button.nextElementSibling;
      expect(line).toHaveAttribute('data-testid', 'trial-records-line');
      expect(line).toHaveTextContent(TRIAL_RECORDS_LINE);
    }
    expect(TRIAL_RECORDS_LINE).toBe('Your records stay yours. Download them from Settings.');
  });

  it('fires both the plan-select and trial-start events from a card', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => [{ tier: 'starter', label: 'Starter', priceCents: 9900, seatLimit: 5 }],
    } as Response);
    const user = userEvent.setup();
    render(<PricingPlans />);

    await user.click(await screen.findByRole('link', { name: 'Start free trial on Starter' }));
    expect(trackEvent).toHaveBeenCalledWith('plan_select_click', { tier: 'starter' });
    expect(trackEvent).toHaveBeenCalledWith('trial_start_click', {
      placement: 'pricing_card',
      tier: 'starter',
    });
  });

  it('formats prices with a thousands separator', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => [{ tier: 'growth', label: 'Growth', priceCents: 249000, seatLimit: 15 }],
    } as Response);
    render(<PricingPlans />);
    expect(await screen.findByText('$2,490')).toBeInTheDocument();
  });

  it('states the trial and the card requirement under the heading', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => [{ tier: 'starter', label: 'Starter', priceCents: 9900, seatLimit: 5, trialDays: 30 }],
    } as Response);
    render(<PricingTrialNote />);
    expect(
      await screen.findByText(
        "Starter and Growth both start with a 30-day free trial. We'll ask for a card to start; you won't be charged until the trial ends.",
      ),
    ).toBeInTheDocument();
  });

  it('lists what each plan includes when the API sends it, and still renders without it', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => [
        {
          tier: 'starter',
          label: 'Starter',
          priceCents: 9900,
          seatLimit: 5,
          features: ['Required-step checklists', 'Your General Price List online'],
        },
        { tier: 'growth', label: 'Growth', priceCents: 24900, seatLimit: 15, popular: true },
      ],
    } as Response);

    render(<PricingPlans />);

    await waitFor(() => screen.getByText('Required-step checklists'));
    expect(screen.getByText('Your General Price List online')).toBeInTheDocument();
    // Growth came back without features: its seats and cases lines still show.
    expect(screen.getByText('Up to 15 seats')).toBeInTheDocument();
    expect(screen.getAllByText('Unlimited cases').length).toBeGreaterThanOrEqual(2);
  });

  it('falls back to a link to the real pricing page if the fetch fails', async () => {
    global.fetch = jest.fn().mockRejectedValue(new Error('network error'));

    render(<PricingPlans />);

    await waitFor(() =>
      expect(screen.getByRole('link', { name: /See plans/i })).toHaveAttribute(
        'href',
        appLinks.pricing,
      ),
    );
    expect(screen.getByRole('link', { name: /See plans/i })).not.toHaveAttribute('target');
  });
});

describe('pricing with no plans (Law 29)', () => {
  beforeEach(() => resetPlansCache());

  it.each([
    ['an empty list', []],
    ['a body that is not a list', { closed: true }],
  ])('renders no cards and no trial note for %s', async (_label, body) => {
    global.fetch = jest.fn().mockResolvedValue({ ok: true, json: async () => body } as Response);
    const { container } = render(
      <>
        <PricingTrialNote />
        <PricingPlans />
      </>,
    );
    await waitFor(() => expect(container).toBeEmptyDOMElement());
  });
});
