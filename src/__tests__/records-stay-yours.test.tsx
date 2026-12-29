import { render, screen, within } from '@testing-library/react';
import PricingPage from '@/app/pricing/page';
import { RecordsStayYours } from '@/components/records-stay-yours';
import { PRICING_RECORDS_HEADING, PRICING_RECORDS_LINES } from '@/lib/records-copy';
import { resetPlansCache } from '@/lib/plans-api';
import { resetFoundingOfferCache } from '@/lib/founding-offer-api';

jest.mock('@/lib/analytics', () => ({ trackEvent: jest.fn() }));

describe('Your records stay yours (pricing, Law 11)', () => {
  beforeEach(() => {
    resetPlansCache();
    resetFoundingOfferCache();
    global.fetch = jest.fn().mockResolvedValue({ ok: true, json: async () => [] } as Response);
  });

  it('says the approved three lines, word for word', () => {
    expect(PRICING_RECORDS_HEADING).toBe('Your records stay yours');
    expect(PRICING_RECORDS_LINES).toEqual([
      'Download your case files and documents in one file whenever you need them. No fee.',
      'Monthly or yearly billing. Cancel any time in Settings.',
      'After your plan ends: 30 days view-only, then your records are kept until you ask us to delete them or until DoveWatch closes (see Your data). Deletion follows our Terms.',
    ]);
  });

  it('renders the heading and each line in order', () => {
    render(<RecordsStayYours />);

    const block = screen.getByTestId('pricing-records');
    expect(within(block).getByRole('heading', { level: 2, name: PRICING_RECORDS_HEADING })).toBeInTheDocument();
    const items = within(block).getAllByRole('listitem');
    expect(items.map((item) => item.textContent)).toEqual([...PRICING_RECORDS_LINES]);
    expect(within(block).getByRole('link', { name: 'Your data' })).toHaveAttribute('href', '/your-data');
  });

  it('sits on /pricing after the plans, and leaves the shutdown promise to /your-data', async () => {
    const { container } = render(<PricingPage />);

    const block = screen.getByTestId('pricing-records');
    expect(block).toBeInTheDocument();
    // Only the carve-out mentions closing; no notice or timeline here.
    expect(block.textContent).not.toMatch(/shut ?down|wind[- ]down|go(es)? out of business|notice|12 months/i);
    // Below the plan grid, above "Already have an account?".
    const text = container.textContent ?? '';
    expect(text.indexOf(PRICING_RECORDS_HEADING)).toBeLessThan(text.indexOf('Already have an account?'));
    await screen.findAllByRole('link', { name: /Contact Sales/ });
  });
});
