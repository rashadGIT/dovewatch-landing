import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import TourPage, { metadata } from '@/app/tour/page';
import { TOUR_STEPS } from '@/content/tour';
import { resetPlansCache } from '@/lib/plans-api';
import { trackEvent } from '@/lib/analytics';

jest.mock('@/lib/analytics', () => ({ trackEvent: jest.fn() }));

const TITLES = [
  'A family starts online',
  'The case builds itself',
  'Nothing slips through',
  'Texas deadlines, tracked',
  'Veterans, handled',
  'Your price list, laid out the FTC way',
  'What DoveWatch did for you',
];

describe('Tour page', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    resetPlansCache();
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => [
        { tier: 'starter', label: 'Starter', priceCents: 9900, seatLimit: 5, trialDays: 14 },
        { tier: 'growth', label: 'Growth', priceCents: 24900, seatLimit: 15, trialDays: 14 },
      ],
    } as Response);
  });

  it('has the seven steps, with alt text and a hotspot on each', () => {
    expect(TOUR_STEPS.map((s) => s.title)).toEqual(TITLES);
    for (const s of TOUR_STEPS) {
      expect(s.alt.length).toBeGreaterThan(10);
      expect(s.hotspot.x).toBeGreaterThanOrEqual(0);
      expect(s.hotspot.x).toBeLessThanOrEqual(100);
      expect(s.hotspot.y).toBeLessThanOrEqual(100);
      expect(s.body).not.toMatch(/\b(prints?|files?) (the )?(state )?forms?/i);
    }
  });

  it('has page metadata', () => {
    expect(metadata.title).toBeTruthy();
    expect(metadata.description).toBeTruthy();
  });

  it('shows step 1 with the sample label, alt text and a reduced-motion-safe pulse', () => {
    render(<TourPage />);
    expect(screen.getByRole('heading', { level: 2, name: TITLES[0] })).toBeInTheDocument();
    expect(screen.getByText('Sample funeral home')).toBeInTheDocument();
    expect(screen.getByAltText(TOUR_STEPS[0]!.alt)).toBeInTheDocument();
    const pulse = screen.getByTestId('hotspot').querySelector('[aria-hidden="true"]');
    expect(pulse?.className).toContain('motion-safe:animate-ping');
    expect(pulse?.className).not.toMatch(/(^|\s)animate-ping/);
    expect(screen.getByRole('button', { name: 'Back' })).toBeDisabled();
  });

  it('moves with Next and Back, announces and moves focus', async () => {
    const user = userEvent.setup();
    render(<TourPage />);
    await user.click(screen.getByRole('button', { name: /Next/ }));
    const heading = screen.getByRole('heading', { level: 2, name: TITLES[1] });
    expect(heading).toHaveFocus();
    // One announcement only: the focused heading, described by its step label.
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    expect(heading).toHaveAccessibleDescription('Step 2 of 7');
    await user.click(screen.getByRole('button', { name: 'Back' }));
    expect(screen.getByRole('heading', { level: 2, name: TITLES[0] })).toBeInTheDocument();
  });

  it('moves with the arrow keys and stops at the first step', () => {
    render(<TourPage />);
    fireEvent.keyDown(document, { key: 'ArrowRight' });
    fireEvent.keyDown(document, { key: 'ArrowRight' });
    expect(screen.getByRole('heading', { level: 2, name: TITLES[2] })).toBeInTheDocument();
    fireEvent.keyDown(document, { key: 'ArrowLeft' });
    fireEvent.keyDown(document, { key: 'ArrowLeft' });
    fireEvent.keyDown(document, { key: 'ArrowLeft' });
    expect(screen.getByRole('heading', { level: 2, name: TITLES[0] })).toBeInTheDocument();
  });

  it('ignores arrow keys from inputs, editable content, the nav and handled events', () => {
    render(
      <>
        <header>
          <a href="/x">Link</a>
        </header>
        <input aria-label="field" />
        <div contentEditable suppressContentEditableWarning data-testid="ce" />
        <TourPage />
      </>,
    );
    const heading = () => screen.getByRole('heading', { level: 2, name: TITLES[0] });
    fireEvent.keyDown(screen.getByLabelText('field'), { key: 'ArrowRight' });
    const ce = screen.getByTestId('ce');
    Object.defineProperty(ce, 'isContentEditable', { value: true });
    fireEvent.keyDown(ce, { key: 'ArrowRight' });
    fireEvent.keyDown(screen.getByRole('link', { name: 'Link' }), { key: 'ArrowRight' });
    const handled = new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true });
    document.addEventListener('keydown', (e) => e.preventDefault(), { once: true, capture: true });
    document.body.dispatchEvent(handled);
    expect(heading()).toBeInTheDocument();
    // Still works with nothing focused and from within the tour.
    fireEvent.keyDown(document.body, { key: 'ArrowRight' });
    expect(screen.getByRole('heading', { level: 2, name: TITLES[1] })).toBeInTheDocument();
    fireEvent.keyDown(screen.getByRole('button', { name: 'Back' }), { key: 'ArrowLeft' });
    expect(heading()).toBeInTheDocument();
  });

  it('shows the skip-ahead link on every step and honest copy', async () => {
    const user = userEvent.setup();
    render(<TourPage />);
    for (let i = 0; i < TOUR_STEPS.length; i++) {
      expect(screen.getByRole('link', { name: 'Skip ahead: get a 15-minute walkthrough' })).toHaveAttribute(
        'href',
        '/contact?topic=walkthrough',
      );
      await user.click(screen.getByRole('button', { name: i === 6 ? 'See it with your prices' : 'Next' }));
    }
    const all = TOUR_STEPS.map((s) => `${s.title} ${s.body}`).join(' ');
    expect(all).not.toMatch(/FTC-ready|compliant|when the FTC/i);
    expect(TOUR_STEPS[0]!.body).toContain('from their phone, at home');
    expect(TOUR_STEPS[3]!.body).toMatch(/still file through TxEVER\.$/);
    expect(TOUR_STEPS[5]!.body).toContain('laid out to follow the FTC Funeral Rule');
  });

  it('jumps with the progress dots', async () => {
    const user = userEvent.setup();
    render(<TourPage />);
    await user.click(screen.getByRole('button', { name: `Go to step 5: ${TITLES[4]}` }));
    expect(screen.getByRole('heading', { level: 2, name: TITLES[4] })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Go to step 5/ })).toHaveAttribute('aria-current', 'step');
  });

  it('shows a labelled placeholder when an image is missing', () => {
    render(<TourPage />);
    fireEvent.error(screen.getByAltText(TOUR_STEPS[0]!.alt));
    expect(screen.getByText('Screenshot coming')).toBeInTheDocument();
    expect(screen.getByRole('img', { name: TOUR_STEPS[0]!.alt })).toBeInTheDocument();
  });

  it('ends on the walkthrough card, with the trial beside it and no second walkthrough link', async () => {
    const user = userEvent.setup();
    render(<TourPage />);
    await user.click(screen.getByRole('button', { name: `Go to step 7: ${TITLES[6]}` }));
    await user.click(screen.getByRole('button', { name: 'See it with your prices' }));
    expect(screen.getByRole('heading', { name: 'See it with your own prices' })).toBeInTheDocument();

    const walkthrough = screen.getByRole('link', { name: 'Get a 15-minute walkthrough' });
    expect(walkthrough).toHaveAttribute('href', '/contact?topic=walkthrough');
    const trial = screen.getByRole('link', { name: 'Start your free trial' });
    expect(trial).toHaveAttribute('href', 'https://app.dovewatch.com/signup/plan');
    expect(trial).not.toHaveAttribute('target');
    expect(trial.className).toMatch(/\bborder\b/);
    expect(walkthrough.className).toMatch(/bg-primary/);
    // One walkthrough link only: the skip-ahead link is gone at the end.
    expect(screen.queryByRole('link', { name: /Skip ahead/ })).not.toBeInTheDocument();
    expect(await screen.findByText('Or try it yourself: 14 days free, from $99 a month.')).toBeInTheDocument();
    expect(
      screen.getByText('We ask for a card to start. Cancel within the 14 days and you pay nothing.'),
    ).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Get Started' })).not.toBeInTheDocument();

    await user.click(trial);
    expect(trackEvent).toHaveBeenCalledWith('trial_start_click', { placement: 'tour_end' });
    await user.click(walkthrough);
    expect(trackEvent).toHaveBeenCalledWith('walkthrough_click', { placement: 'tour_end' });
  });

  it('shows no price on the end card when the plans fail to load, and Replay restarts', async () => {
    global.fetch = jest.fn().mockRejectedValue(new Error('down'));
    const user = userEvent.setup();
    render(<TourPage />);
    await user.click(screen.getByRole('button', { name: `Go to step 7: ${TITLES[6]}` }));
    await user.click(screen.getByRole('button', { name: 'See it with your prices' }));
    expect(await screen.findByText('Or try it yourself: 14 days free.')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Replay the tour' }));
    expect(screen.getByRole('heading', { level: 2, name: TITLES[0] })).toBeInTheDocument();
  });
});
