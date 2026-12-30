import { render, screen, within } from '@testing-library/react';
import SwitchingPage, { metadata } from '@/app/switching/page';
import PricingPage from '@/app/pricing/page';
import sitemap from '@/app/sitemap';
import { resetPlansCache } from '@/lib/plans-api';
import { resetFoundingOfferCache } from '@/lib/founding-offer-api';

jest.mock('@/lib/analytics', () => ({ trackEvent: jest.fn() }));

beforeEach(() => {
  resetPlansCache();
  resetFoundingOfferCache();
  global.fetch = jest.fn().mockResolvedValue({
    ok: true,
    json: async () => [{ tier: 'starter', label: 'Starter', priceCents: 9900, seatLimit: 5, trialDays: 14 }],
  } as Response);
});

describe('SwitchingPage', () => {
  it('has one h1 and the sections in order', async () => {
    render(<SwitchingPage />);

    expect(screen.getByRole('heading', { level: 1, name: 'Switching to DoveWatch' })).toBeInTheDocument();
    expect(screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)).toEqual([
      'Included with every plan, and during your trial',
      'What comes over',
      'How the move works',
      'A request to send your current provider',
      'While you switch',
      'Your records stay yours',
    ]);
    await screen.findByTestId('starting-price');
  });

  it('keeps every limit of the included move in the same card as the claim', async () => {
    render(<SwitchingPage />);

    const card = screen.getByTestId('switching-included');
    for (const line of [
      'One full move of your records, done by our team.',
      'One catch-up of new cases added in your old system before your switch-over day.',
      'No setup fee.',
      "If we can't read yours, we'll tell you and nothing comes in.",
      "We don't bring over payments and balances",
      'Your trial asks for a card to start. Cancel within the trial and you pay nothing.',
    ]) {
      expect(card).toHaveTextContent(line);
    }
    expect(within(card).getByRole('link', { name: 'See what comes over' })).toHaveAttribute(
      'href',
      '#what-comes-over',
    );
    await screen.findByTestId('starting-price');
  });

  it('shows what comes over as three groups, each with a heading, icon and list', async () => {
    render(<SwitchingPage />);

    const block = screen.getByTestId('switching-what-moves');
    expect(block).toHaveAttribute('id', 'what-comes-over');
    const titles = within(block).getAllByRole('heading', { level: 3 });
    expect(titles.map((h) => h.textContent)).toEqual([
      'Comes over',
      'Comes over, with a note',
      'Stays with your old records',
    ]);
    for (const title of titles) {
      expect(title.parentElement!.querySelector('svg')).not.toBeNull();
      expect(within(title.parentElement!).getByRole('list')).toBeInTheDocument();
    }
    const grid = within(block).getByTestId('switching-groups');
    expect(grid.className).toMatch(/lg:grid-cols-3/);
    for (const title of titles) expect(grid).toContainElement(title);
    expect(grid).toHaveTextContent('Past and open cases (names, dates, informant, service and disposition)');
    expect(grid).toHaveTextContent('Backup files: our team reads them and brings in what comes over.');
    await screen.findByTestId('starting-price');
  });

  it('lists five steps in order and sends an unsigned home to the contact form', async () => {
    const { container } = render(<SwitchingPage />);

    const list = container.querySelector('ol')!;
    expect(within(list).getAllByRole('heading', { level: 3 }).map((h) => h.textContent)).toEqual([
      'Ask your current provider for a copy of your records.',
      'Send it to us.',
      'We bring in 15 cases first, and you check them.',
      'We bring in the rest.',
      'You pick your switch-over day.',
    ]);
    expect(list.children).toHaveLength(5);
    expect(within(list).getByRole('link', { name: 'Send us a message' })).toHaveAttribute(
      'href',
      '/contact?topic=switching',
    );
    expect(within(list).getByRole('link', { name: 'request below' })).toHaveAttribute('href', '#request');
    expect(list).toHaveAttribute('role', 'list');
    const paragraphs = [...list.children[1]!.querySelectorAll('p')].map((p) => p.textContent);
    expect(paragraphs).toEqual([
      'Already signed up? Go to Settings → Import records and choose "Want us to do it? Send us your file".',
      "Not signed up yet? Send us a message and we'll help you get set up so you can send it securely. Please don't email the file itself.",
    ]);
    await screen.findByTestId('starting-price');
  });

  it('closes with one call to action, without the short records line', async () => {
    const { container } = render(<SwitchingPage />);

    expect(container.querySelectorAll('[data-placement]')).toHaveLength(1);
    expect(screen.getByRole('link', { name: 'Talk to us about your move' })).toHaveAttribute(
      'href',
      '/contact?topic=switching',
    );
    expect(screen.getByRole('link', { name: 'Start your free trial' })).toBeInTheDocument();
    expect(screen.getByTestId('pricing-records')).toBeInTheDocument();
    expect(screen.queryByTestId('trial-records-line')).not.toBeInTheDocument();
    await screen.findByTestId('starting-price');
  });

  it('has its own metadata, share image and sitemap entry', () => {
    expect(metadata.title).toEqual({ absolute: 'Switching to DoveWatch' });
    expect(metadata.description).toBe(
      "How moving your funeral home's records to DoveWatch works: what comes over, what you check, and how you choose your switch-over day.",
    );
    expect(metadata.alternates).toEqual({ canonical: '/switching' });
    expect(metadata.openGraph).toMatchObject({
      url: '/switching',
      siteName: 'DoveWatch',
      images: [expect.objectContaining({ url: '/opengraph-image.png' })],
    });
    expect(sitemap().map((entry) => entry.url)).toContain('https://dovewatch.com/switching');
  });
});

describe('pricing page', () => {
  it('links to the switching page under the records card', () => {
    render(<PricingPage />);

    const line = screen.getByTestId('pricing-switching');
    expect(line).toHaveTextContent('Switching from another system? See how moving your records works');
    expect(within(line).getByRole('link', { name: 'See how moving your records works' })).toHaveAttribute(
      'href',
      '/switching',
    );
    expect(screen.getByTestId('pricing-records').nextElementSibling).toBe(line);
  });
});
