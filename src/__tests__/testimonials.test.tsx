import { readFileSync } from 'node:fs';
import path from 'node:path';
import { render, screen, waitFor, within, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QuoteCard, Testimonials } from '@/components/testimonials';
import { TourPlayer } from '@/components/tour-player';
import { resetTestimonialsCache, type PublicQuote, type TestimonialPlacement } from '@/lib/testimonials-api';
import * as copy from '@/lib/testimonials-copy';
import { resetPlansCache } from '@/lib/plans-api';
import { directorQuote, familyQuote, quotes } from './testimonial-fixtures';

jest.mock('@/lib/analytics', () => ({ trackEvent: jest.fn() }));

function stubFeed(list: PublicQuote[] | 'fail' | 'bad') {
  global.fetch = jest.fn(async (url: RequestInfo | URL) => {
    if (!String(url).includes('/testimonials/')) return { ok: true, json: async () => [] } as Response;
    if (list === 'fail') return { ok: false, status: 500 } as Response;
    return { ok: true, json: async () => (list === 'bad' ? { quotes: [{}] } : { quotes: list }) } as Response;
  }) as typeof fetch;
}

const settle = () => act(async () => new Promise((resolve) => setTimeout(resolve, 0)));
const cards = () => screen.queryAllByTestId('quote-card');

beforeEach(() => {
  resetTestimonialsCache();
  resetPlansCache();
  delete process.env.NEXT_PUBLIC_SIGNUPS_CLOSED;
});
afterAll(() => {
  delete process.env.NEXT_PUBLIC_SIGNUPS_CLOSED;
});

describe('minimums and counts', () => {
  it.each<[Exclude<TestimonialPlacement, 'tour'>, number, number]>([
    ['home', 0, 0],
    ['home', 1, 0],
    ['home', 2, 0],
    ['home', 3, 3],
    ['home', 4, 4],
    ['home', 5, 4],
    ['home', 6, 6],
    ['pricing', 0, 0],
    ['pricing', 1, 1],
    ['pricing', 2, 2],
    ['pricing', 6, 2],
    ['why', 0, 0],
    ['why', 1, 1],
    ['why', 3, 2],
  ])('%s with %i quotes shows %i', async (placement, given, shown) => {
    stubFeed(quotes(given));
    render(<Testimonials placement={placement} />);
    await settle();

    expect(cards()).toHaveLength(shown);
    if (shown === 0) {
      expect(screen.queryByTestId('testimonials')).not.toBeInTheDocument();
    } else {
      expect(screen.getByRole('region', { name: 'In their own words' })).toBeInTheDocument();
    }
  });

  it.each<[number, string]>([
    [3, 'lg:grid-cols-3'],
    [4, 'md:grid-cols-2'],
    [5, 'md:grid-cols-2'],
    [6, 'lg:grid-cols-3'],
  ])('home with %i quotes uses %s', async (given, columns) => {
    stubFeed(quotes(given));
    render(<Testimonials placement="home" />);
    await settle();
    expect(cards()[0]!.parentElement).toHaveClass('grid', columns);
    expect(cards()[0]!.parentElement).not.toHaveClass('md:auto-rows-fr');
    expect(cards()[0]!.parentElement).not.toHaveClass('md:grid-cols-3');
  });

  it('folds 6 to 3 below a large screen, then "Show 3 more" moves focus to the 4th and goes away', async () => {
    const user = userEvent.setup();
    stubFeed(quotes(6));
    render(<Testimonials placement="home" />);
    const button = await screen.findByRole('button', { name: 'Show 3 more' });

    expect(button).toHaveAttribute('aria-expanded', 'false');
    expect(cards().filter((c) => c.classList.contains('hidden'))).toHaveLength(3);
    expect(cards()[3]).toHaveClass('hidden', 'lg:flex');
    expect(button.parentElement).toHaveClass('lg:hidden');
    await user.click(button);

    expect(cards()[3]).toHaveFocus();
    expect(cards().filter((c) => c.classList.contains('hidden'))).toHaveLength(0);
    expect(screen.queryByRole('button', { name: 'Show 3 more' })).not.toBeInTheDocument();
  });

  it.each(['fail', 'bad'] as const)('renders nothing on a %s response', async (kind) => {
    stubFeed(kind);
    const { container } = render(<Testimonials placement="pricing" />);
    await settle();
    expect(container).toBeEmptyDOMElement();
  });

  it('renders nothing and asks for nothing once signups are closed', async () => {
    process.env.NEXT_PUBLIC_SIGNUPS_CLOSED = 'true';
    stubFeed(quotes(6));
    const { container } = render(<Testimonials placement="home" />);
    await settle();
    expect(container).toBeEmptyDOMElement();
    expect(global.fetch).not.toHaveBeenCalled();
  });
});

describe('QuoteCard', () => {
  it('is a figure with the words as given and no controls', () => {
    const { container } = render(<QuoteCard quote={directorQuote('A & B said "yes".')} />);
    const figure = screen.getByRole('figure');
    expect(figure.querySelector('blockquote')).toHaveTextContent('A & B said "yes".');
    expect(figure.querySelector('figcaption')).not.toBeNull();
    expect(figure.querySelector('[aria-hidden="true"]')).not.toBeNull();
    expect(container.querySelector('a, button')).toBeNull();
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
  });

  it.each(Object.entries(copy.DISCLOSURE_LINES))('prints the %s disclosure under the credit', (code, line) => {
    render(<QuoteCard quote={directorQuote('Words.', [code as keyof typeof copy.DISCLOSURE_LINES])} />);
    const list = screen.getByRole('list');
    expect(list).toHaveClass('space-y-2');
    expect(within(list).getByRole('listitem').textContent).toBe(line);
  });

  it('pins the disclosure wording', () => {
    expect(copy.DISCLOSURE_LINES).toEqual({
      founding: 'Their home joined as a Founding home, with a lower DoveWatch price while it stays subscribed.',
      promo: 'Their home got free months of DoveWatch through an early-access offer.',
      referral_trial: 'Their home started with a free DoveWatch trial after another home referred it.',
      referral_reward: 'Their home has earned DoveWatch account credit for referring other homes.',
      discount: 'Their home has had DoveWatch free or at a discount.',
      insider_employee: 'Works for DoveWatch or does paid work for it.',
      insider_family: 'Is related to someone who works at DoveWatch.',
      insider_friend_or_advisor: "Is a friend of, or advisor to, DoveWatch's founder.",
    });
  });

  it('gives a family two credit lines', () => {
    render(<QuoteCard quote={familyQuote} />);
    const caption = screen.getByRole('figure').querySelector('figcaption')!;
    const lines = [...caption.querySelectorAll('p')].map((p) => p.textContent);
    expect(lines).toEqual(['Maria, a daughter in Georgia', 'On the family portal']);
  });
});

describe('formatCredit', () => {
  const director = directorQuote().credit as Extract<PublicQuote['credit'], { kind: 'director' }>;
  const line = (credit: PublicQuote['credit']) => {
    const { lead, rest } = copy.formatCredit(credit);
    return lead + rest;
  };

  it('prints only what the chosen level allows', () => {
    expect(line({ ...director, attribution: 'title_state', title: 'Funeral director' })).toBe('Funeral director, Ohio');
    expect(line({ ...director, attribution: 'name_title_state', title: 'Funeral director' })).toBe(
      'Jane Smith, Funeral director, Ohio',
    );
    expect(line(director)).toBe('Jane Smith, Owner, Smith Funeral Home, Dayton, Ohio');
    expect(line({ ...director, city: null })).toBe('Jane Smith, Owner, Smith Funeral Home, Ohio');
  });

  it('uses the fixed relationship and feature phrases', () => {
    const family = familyQuote.credit as Extract<PublicQuote['credit'], { kind: 'family' }>;
    expect(line({ ...family, nameOrInitial: 'R.', relationship: 'uncle', state: 'TX' })).toBe('R., an uncle in Texas');
    expect(Object.values(copy.FEATURE_PHRASES).map((p) => `On ${p}`)).toEqual([
      'On the family portal',
      'On signing papers online',
      'On updates from the funeral home',
      'On the online forms',
    ]);
    expect(Object.values(copy.RELATIONSHIP_PHRASES)).toEqual([
      'a daughter', 'a son', 'a wife', 'a husband', 'a partner', 'a mother', 'a father', 'a sister',
      'a brother', 'a granddaughter', 'a grandson', 'an aunt', 'an uncle', 'a niece', 'a nephew',
      'a family friend', 'a relative',
    ]);
  });
});

describe('tour end card', () => {
  const toEnd = async () => {
    await settle();
    await userEvent.setup().click(screen.getByRole('button', { name: /Go to step 7/ }));
    await userEvent.setup().click(screen.getByRole('button', { name: 'See it with your prices' }));
  };

  it('shows one compact quote above "Replay the tour", fetched on mount', async () => {
    stubFeed(quotes(3));
    render(<TourPlayer />);
    await waitFor(() =>
      expect(global.fetch).toHaveBeenCalledWith(expect.stringMatching(/placement=tour$/)),
    );
    await toEnd();

    expect(cards()).toHaveLength(1);
    expect(cards()[0]!.querySelector('blockquote')).toHaveClass('text-base');
    const replay = screen.getByRole('button', { name: 'Replay the tour' });
    expect(cards()[0]!.compareDocumentPosition(replay) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('shows none without a quote, or once signups are closed', async () => {
    stubFeed([]);
    const first = render(<TourPlayer />);
    await toEnd();
    expect(screen.queryByTestId('tour-testimonial')).not.toBeInTheDocument();
    first.unmount();

    process.env.NEXT_PUBLIC_SIGNUPS_CLOSED = 'true';
    resetTestimonialsCache();
    stubFeed(quotes(3));
    render(<TourPlayer />);
    await userEvent.setup().click(screen.getByRole('button', { name: /Go to step 7/ }));
    await userEvent.setup().click(screen.getByRole('button', { name: 'Finish' }));
    await settle();
    expect(cards()).toHaveLength(0);
    expect(global.fetch).not.toHaveBeenCalledWith(expect.stringContaining('/testimonials/'));
  });

  it('adds no card when the quote arrives after the end card is shown', async () => {
    let deliver!: () => void;
    const late = new Promise<Response>((resolve) => {
      deliver = () => resolve({ ok: true, json: async () => ({ quotes: quotes(1) }) } as Response);
    });
    global.fetch = jest.fn((url: RequestInfo | URL) =>
      String(url).includes('/testimonials/')
        ? late
        : Promise.resolve({ ok: true, json: async () => [] } as Response),
    ) as typeof fetch;
    render(<TourPlayer />);
    await toEnd();

    deliver();
    await settle();
    expect(screen.getByRole('button', { name: 'Replay the tour' })).toBeInTheDocument();
    expect(cards()).toHaveLength(0);
  });
});

describe('guards', () => {
  // DoveWatch's own words near quotes. Author words are never checked.
  const BANNED = [/\b(every director|all our customers|rated|ratings?|stars?|reviews?)\b/i, /100(%| ?percent)/i];
  const own = [
    copy.TESTIMONIALS_HEADING,
    copy.SHOW_MORE_LABEL,
    ...Object.values(copy.DISCLOSURE_LINES),
    ...Object.values(copy.RELATIONSHIP_PHRASES),
    ...Object.values(copy.FEATURE_PHRASES),
    ...[directorQuote(), familyQuote].flatMap((q) => Object.values(copy.formatCredit(q.credit)).filter(Boolean)),
  ] as string[];

  it('the rules catch what they are meant to catch', () => {
    for (const probe of ['Every director agrees', 'All our customers', 'Rated highly', '5 stars', 'Reviews', '100% happy']) {
      expect(BANNED.some((rule) => rule.test(probe))).toBe(true);
    }
  });

  it('our own quote copy has no ratings, review or everyone claims', () => {
    for (const text of own) {
      for (const rule of BANNED) expect(text).not.toMatch(rule);
    }
  });

  it('test fixtures pass the same guard', () => {
    for (const q of [...quotes(6), directorQuote(), familyQuote]) {
      for (const rule of BANNED) expect(q.text).not.toMatch(rule);
    }
  });

  it.each([
    'components/testimonials.tsx',
    'components/tour-player.tsx',
    'lib/testimonials-api.ts',
    'lib/testimonials-copy.ts',
  ])('%s never injects HTML', (file) => {
    expect(readFileSync(path.join(__dirname, '..', file), 'utf8')).not.toContain('dangerouslySetInnerHTML');
  });
});
