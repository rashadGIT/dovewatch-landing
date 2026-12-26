import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TrialCta } from '@/components/trial-cta';
import { resetPlansCache } from '@/lib/plans-api';
import { trackEvent } from '@/lib/analytics';

jest.mock('@/lib/analytics', () => ({ trackEvent: jest.fn() }));

describe('TrialCta', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    resetPlansCache();
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => [{ tier: 'starter', label: 'Starter', priceCents: 9900, seatLimit: 5, trialDays: 14 }],
    } as Response);
  });

  it('links the trial to the app plan page in the same tab and the walkthrough to the form', async () => {
    const { container } = render(<TrialCta placement="hero" />);

    const trial = screen.getByRole('link', { name: 'Start your free trial' });
    expect(trial).toHaveAttribute('href', 'https://app.dovewatch.com/signup/plan');
    expect(trial).not.toHaveAttribute('target');
    expect(trial.className).toMatch(/min-h-11/);
    expect(trial.textContent).not.toMatch(/↗/);
    const walkthrough = screen.getByRole('link', { name: 'Get a 15-minute walkthrough' });
    expect(walkthrough).toHaveAttribute('href', '/contact?topic=walkthrough');
    expect(walkthrough.className).toMatch(/min-h-11/);
    expect(container.firstElementChild).toHaveAttribute('data-placement', 'hero');
    await screen.findByTestId('starting-price');
  });

  it('sends events tagged with the placement', async () => {
    const user = userEvent.setup();
    render(<TrialCta placement="home_end" />);

    await user.click(screen.getByRole('link', { name: 'Start your free trial' }));
    expect(trackEvent).toHaveBeenCalledWith('trial_start_click', { placement: 'home_end' });
    await user.click(screen.getByRole('link', { name: 'Get a 15-minute walkthrough' }));
    expect(trackEvent).toHaveBeenCalledWith('walkthrough_click', { placement: 'home_end' });
    await screen.findByTestId('starting-price');
  });

  it('adds the tour link last only when asked', async () => {
    const { unmount } = render(<TrialCta placement="hero" />);
    expect(screen.queryByRole('link', { name: 'or take the 2-minute tour' })).not.toBeInTheDocument();
    unmount();

    const { container } = render(<TrialCta placement="hero" tourLink />);
    const tour = screen.getByRole('link', { name: 'or take the 2-minute tour' });
    expect(tour).toHaveAttribute('href', '/tour');
    expect(container.querySelector('[data-placement]')?.lastElementChild).toBe(tour);
    expect(await screen.findByText('We ask for a card to start.', { exact: false })).toBeInTheDocument();
  });
});
