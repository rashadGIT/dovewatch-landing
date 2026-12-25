import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { FoundingOffer } from '@/components/founding-offer';
import PricingPage from '@/app/pricing/page';
import { resetFoundingOfferCache } from '@/lib/founding-offer-api';
import { resetPlansCache } from '@/lib/plans-api';
import { trackEvent } from '@/lib/analytics';

jest.mock('@/lib/analytics', () => ({ trackEvent: jest.fn() }));

const PLANS = [{ tier: 'starter', label: 'Starter', priceCents: 9900, seatLimit: 5, trialDays: 14 }];
const OFFER = {
  active: true,
  cap: 25,
  open: 22,
  claimed: 3,
  endsAt: '2099-07-01T04:59:00.000Z',
  percentOff: 25,
};

function mockApi(offer: unknown, offerOk = true) {
  global.fetch = jest.fn((url: string) => {
    if (url.endsWith('/signup/plans/founding-offer')) {
      return Promise.resolve(
        offerOk
          ? ({ ok: true, json: async () => offer } as Response)
          : ({ ok: false, status: 500 } as Response),
      );
    }
    return Promise.resolve({ ok: true, json: async () => PLANS } as Response);
  }) as jest.Mock;
}

// Lets every pending fetch settle so a "renders nothing" check is meaningful.
async function settle() {
  await waitFor(() => expect(global.fetch).toHaveBeenCalledTimes(2));
  await new Promise((resolve) => setTimeout(resolve, 0));
}

describe('FoundingOffer', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    resetFoundingOfferCache();
    resetPlansCache();
  });

  it('says "Limited to the first 25 homes" before 5 are claimed, with the card disclosure', async () => {
    mockApi(OFFER);
    render(<FoundingOffer placement="pricing" />);

    expect(
      await screen.findByText(
        /Founding homes: 25% off your plan for as long as your subscription stays\s+active\./,
      ),
    ).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent(
      'Limited to the first 25 homes · offer ends June 30, 2099.',
    );
    expect(
      screen.getByText(
        /After your 14-day free trial · card required · if a founding spot is\s+still open when your trial starts\./,
      ),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Founding discount terms' })).toHaveAttribute(
      'href',
      '/terms#founding-discount',
    );
    expect(screen.getByRole('complementary')).toBeInTheDocument();
  });

  it('counts open spots once 5 are claimed', async () => {
    mockApi({ ...OFFER, claimed: 7, open: 18 });
    render(<FoundingOffer placement="pricing" />);

    expect(await screen.findByRole('status')).toHaveTextContent(
      '18 of 25 spots open · offer ends June 30, 2099.',
    );
  });

  it('never uses urgency or price-lock wording', async () => {
    mockApi({ ...OFFER, claimed: 24, open: 1 });
    const { container } = render(<FoundingOffer placement="pricing" />);
    await screen.findByRole('status');

    expect(container.textContent).not.toMatch(/hurry|almost gone|only \d|left|locked|lock in|price lock|act now/i);
  });

  it.each([
    ['inactive', { ...OFFER, active: false }],
    ['full', { ...OFFER, open: 0, claimed: 25 }],
    ['unpriced', { ...OFFER, percentOff: null }],
    ['a percentage other than 25', { ...OFFER, percentOff: 20 }],
    ['past the deadline', { ...OFFER, endsAt: '2020-01-01T00:00:00.000Z' }],
    ['a malformed response', [{ tier: 'starter' }]],
  ])('renders nothing when %s', async (_label, offer) => {
    mockApi(offer);
    const { container } = render(<FoundingOffer placement="pricing" />);
    await settle();

    expect(container).toBeEmptyDOMElement();
    expect(trackEvent).not.toHaveBeenCalled();
  });

  it('renders nothing when the request fails', async () => {
    mockApi(null, false);
    const { container } = render(<FoundingOffer placement="pricing" />);
    await settle();

    expect(container).toBeEmptyDOMElement();
  });

  it('sends a view event once shown and a click event from the terms link', async () => {
    mockApi(OFFER);
    const user = userEvent.setup();
    render(<FoundingOffer placement="home_hero" />);

    const link = await screen.findByRole('link', { name: 'Founding discount terms' });
    expect(trackEvent).toHaveBeenCalledWith('founding_offer_view', { placement: 'home_hero', open: 22 });
    expect(trackEvent).toHaveBeenCalledTimes(1);

    await user.click(link);
    expect(trackEvent).toHaveBeenCalledWith('founding_offer_click', {
      placement: 'home_hero',
      target: 'terms',
    });
  });

  it('appears on /pricing above the plan cards', async () => {
    mockApi(OFFER);
    render(<PricingPage />);

    const band = await screen.findByTestId('founding-offer');
    const firstCard = await screen.findByRole('heading', { level: 2, name: 'Starter' });
    expect(band.compareDocumentPosition(firstCard) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
});
