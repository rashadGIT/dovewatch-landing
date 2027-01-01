import { render, screen, waitForElementToBeRemoved } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TrialCta } from '@/components/trial-cta';
import { resetPlansCache } from '@/lib/plans-api';
import { trackEvent } from '@/lib/analytics';
import { TRIAL_RECORDS_LINE } from '@/lib/records-copy';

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

  it('says the records stay yours right under the trial button, before the price lines', async () => {
    const { container } = render(<TrialCta placement="hero" tourLink />);

    const line = screen.getByTestId('trial-records-line');
    expect(line).toHaveTextContent(TRIAL_RECORDS_LINE);
    const buttons = screen.getByRole('link', { name: 'Start your free trial' }).parentElement;
    expect(buttons?.nextElementSibling).toBe(line);
    await screen.findByTestId('starting-price');
    expect(line.nextElementSibling).toBe(screen.getByTestId('starting-price'));
    // The tour link stays last.
    expect(container.querySelector('[data-placement]')?.lastElementChild).toHaveTextContent('or take the 2-minute tour');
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

  // Law 29: with no plans there is no card line, so there are no buttons to sit above it.
  it('hides the buttons when there are no plans', async () => {
    global.fetch = jest.fn().mockResolvedValue({ ok: true, json: async () => [] } as Response);
    render(<TrialCta placement="hero" />);

    await waitForElementToBeRemoved(() => screen.queryByRole('link', { name: 'Start your free trial' }));
    expect(screen.queryByRole('link', { name: 'Get a 15-minute walkthrough' })).not.toBeInTheDocument();
    expect(screen.queryByTestId('starting-price')).not.toBeInTheDocument();
  });

  it('keeps "Talk to us about your move" when there are no plans', async () => {
    global.fetch = jest.fn().mockResolvedValue({ ok: true, json: async () => [] } as Response);
    render(<TrialCta placement="switching" lead="switching" hideRecordsLine />);

    await waitForElementToBeRemoved(() => screen.queryByRole('link', { name: 'Start your free trial' }));
    expect(screen.getByRole('link', { name: 'Talk to us about your move' })).toHaveAttribute(
      'href',
      '/contact?topic=switching',
    );
    expect(screen.getAllByRole('link')).toHaveLength(1);
  });

  // Law 39: the two props only change the switching page.
  it('leads with the move, then the trial, on the switching page', async () => {
    const user = userEvent.setup();
    render(<TrialCta placement="switching" lead="switching" hideRecordsLine />);

    const links = screen.getAllByRole('link');
    expect(links.slice(0, 2).map((link) => link.textContent)).toEqual([
      'Talk to us about your move',
      'Start your free trial',
    ]);
    expect(links[0]).toHaveAttribute('href', '/contact?topic=switching');
    expect(links[0]!.className).toMatch(/bg-primary/);
    expect(links[0]!.className).toMatch(/min-h-11/);
    expect(links[1]!.className).toMatch(/border-border/);
    expect(screen.queryByRole('link', { name: /walkthrough/i })).not.toBeInTheDocument();
    expect(screen.queryByTestId('trial-records-line')).not.toBeInTheDocument();
    await screen.findByTestId('starting-price');

    await user.click(links[0]!);
    expect(trackEvent).toHaveBeenCalledWith('switching_contact_click', { placement: 'switching' });
  });

  it('keeps the trial button solid and first, with the records line, by default', async () => {
    render(<TrialCta placement="hero" />);

    const trial = screen.getByRole('link', { name: 'Start your free trial' });
    expect(screen.getAllByRole('link')[0]).toBe(trial);
    expect(trial.className).toMatch(/bg-primary/);
    expect(screen.queryByRole('link', { name: /your move/i })).not.toBeInTheDocument();
    expect(screen.getByTestId('trial-records-line')).toBeInTheDocument();
    await screen.findByTestId('starting-price');
  });
});
