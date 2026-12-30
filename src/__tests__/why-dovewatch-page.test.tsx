import { render, screen, within } from '@testing-library/react';
import WhyDoveWatchPage, { metadata } from '@/app/why-dovewatch/page';
import { COMPETITOR_PRODUCTS } from '@/lib/competitors';
import { resetPlansCache } from '@/lib/plans-api';

// Brand names only: "Paper / spreadsheets" and "Other…" aren't products, and
// "Tribute (FrontRunner)" is two names.
const BRAND_NAMES = COMPETITOR_PRODUCTS.filter(
  (product) => product.value !== 'paper_spreadsheets' && product.value !== 'other',
).flatMap((product) => product.label.split(/[()]/).map((part) => part.trim()).filter(Boolean));

function escapeRegExp(text: string) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

describe('WhyDoveWatchPage', () => {
  beforeEach(() => {
    resetPlansCache();
    global.fetch = jest.fn().mockResolvedValue({ ok: true, json: async () => [{ tier: 'starter', label: 'Starter', priceCents: 9900, seatLimit: 5 }] } as Response);
  });

  it('shows the heading, the four reasons and a way to reach us', async () => {
    render(<WhyDoveWatchPage />);

    expect(screen.getByRole('heading', { level: 1, name: 'Why DoveWatch' })).toBeInTheDocument();
    expect(screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)).toEqual([
      'The parts you use every day',
      'Independent, like you',
      'Nothing to install',
      'Questions? Talk to us',
    ]);
    expect(screen.getByRole('link', { name: 'Send us a note' })).toHaveAttribute(
      'href',
      '/contact',
    );
    expect(screen.getByRole('link', { name: 'Start your free trial' })).toHaveAttribute(
      'href',
      'https://app.dovewatch.com/signup/plan',
    );
    expect(screen.getByRole('link', { name: 'Get a 15-minute walkthrough' })).toHaveAttribute(
      'href',
      '/contact?topic=walkthrough',
    );
    expect(screen.queryByRole('link', { name: 'Talk to Sales' })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'See Pricing' })).not.toBeInTheDocument();
    await screen.findByTestId('starting-price');
  });

  it('names no competitor', () => {
    expect(BRAND_NAMES).toEqual(expect.arrayContaining(['Passare', 'Tribute', 'FrontRunner']));
    const { container } = render(<WhyDoveWatchPage />);
    const text = [container.textContent, metadata.description, metadata.openGraph?.description].join(' ');

    for (const name of BRAND_NAMES) {
      // Case-sensitive whole word, so the ordinary word "gather" can't trip it.
      expect(text).not.toMatch(new RegExp(`\\b${escapeRegExp(name)}\\b`));
    }
  });

  it('says DoveWatch is founder-owned and links to the About page (Law 20)', () => {
    render(<WhyDoveWatchPage />);

    const card = screen.getByTestId('independence-card');
    expect(card).toHaveTextContent('Founder-owned, with no outside investors.');
    expect(card).toHaveTextContent('Made for family-owned homes');
    expect(within(card).getByRole('link', { name: "How we're owned" })).toHaveAttribute('href', '/about');
  });

  it('links to how switching works on its own line under the cards (Law 39)', () => {
    render(<WhyDoveWatchPage />);

    const line = screen.getByTestId('why-switching');
    const link = within(line).getByRole('link', {
      name: 'Moving from another system? How switching works',
    });
    expect(link).toHaveAttribute('href', '/switching');
    expect(link.className).toMatch(/min-h-11/);
    expect(line.previousElementSibling).toContainElement(screen.getByTestId('independence-card'));
    expect(line.previousElementSibling).not.toContainElement(link);
  });

  it('claims nothing that is not live: no state rules, no compliance', () => {
    const { container } = render(<WhyDoveWatchPage />);

    expect(container.textContent).not.toMatch(/state rules|texas/i);
    expect(container.textContent).not.toMatch(/complian/i);
  });

  it('keeps the shared share image in its own link preview', () => {
    // Absolute, so the tab doesn't read "Why DoveWatch — DoveWatch".
    expect(metadata.title).toEqual({ absolute: 'Why DoveWatch' });
    expect(metadata.alternates).toEqual({ canonical: '/why-dovewatch' });
    expect(metadata.openGraph).toMatchObject({
      url: '/why-dovewatch',
      siteName: 'DoveWatch',
      images: [expect.objectContaining({ url: '/opengraph-image.png' })],
    });
  });
});
