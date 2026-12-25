import { render, screen, within } from '@testing-library/react';
import AboutPage, { metadata } from '@/app/about/page';
import { resetPlansCache } from '@/lib/plans-api';
import {
  DECISIONS,
  EXPORT_LINE,
  OWNERSHIP_CHANGE_POINTS,
  OWNERSHIP_CHANGE_SUMMARY,
  STORY,
  TERMS_CONTROL,
} from '@/lib/about-copy';
import {
  CANCEL_WINDOW_DAYS,
  LATE_NOTICE_DAYS,
  NOTICE_DAYS,
  OWNERSHIP_CLAIM,
  TAGLINE,
  WHAT_WE_DONT_SELL,
  formatConfirmedOn,
} from '@/lib/ownership';

describe('AboutPage (Law 20)', () => {
  beforeEach(() => {
    resetPlansCache();
    global.fetch = jest.fn().mockResolvedValue({ ok: true, json: async () => [] } as Response);
  });

  it('leads with the tagline under the page heading', async () => {
    render(<AboutPage />);

    expect(screen.getByRole('heading', { level: 1, name: 'About DoveWatch' })).toBeInTheDocument();
    expect(screen.getByText(TAGLINE)).toBeInTheDocument();
    await screen.findByTestId('starting-price');
  });

  it('names the founder by first name, says where it is built, and tells the sourced story', () => {
    render(<AboutPage />);

    const who = screen.getByTestId('about-who');
    expect(within(who).getByRole('heading', { name: 'Who builds it' })).toBeInTheDocument();
    expect(who).toHaveTextContent('Rashad, founder · Built in Texas');
    // Pinned: the story is a factual claim. Change it only through the claim
    // log in docs/legal/law20-independence-substantiation.md.
    expect(STORY).toBe(
      'In 2026 we commissioned seventeen interviews with independent funeral homes in Texas, Arizona, Idaho and New Mexico. Four of them kept their own checklist outside their system, just so nothing would fall through the cracks, and two more triple-checked everything. DoveWatch is built so the checklist in your system does that job.',
    );
    expect(who).toHaveTextContent(STORY);
    // No last name and no photo yet (owner's choice).
    expect(who.querySelector('img')).toBeNull();
  });

  it('states the ownership facts with the date they were last confirmed', () => {
    render(<AboutPage />);

    const owned = screen.getByTestId('about-owned');
    expect(owned).toHaveTextContent(OWNERSHIP_CLAIM);
    expect(OWNERSHIP_CLAIM).toContain('AutoMagicLy LLC');
    expect(OWNERSHIP_CLAIM).toContain('no outside investors');
    expect(owned).toHaveTextContent(WHAT_WE_DONT_SELL);
    expect(owned).toHaveTextContent(DECISIONS);
    expect(owned).toHaveTextContent(`Ownership facts last confirmed ${formatConfirmedOn()}.`);
    expect(formatConfirmedOn('2026-12-25')).toBe('December 25, 2026');
  });

  it('describes the export exactly as it works: cases and documents, by the funeral director', () => {
    render(<AboutPage />);

    const records = screen.getByTestId('about-records');
    expect(records).toHaveTextContent(EXPORT_LINE);
    expect(records).not.toHaveTextContent(/export everything|all your data/i);
    expect(within(records).getByRole('link', { name: 'security page' })).toHaveAttribute('href', '/security');
  });

  it('summarises the change-of-ownership promise from the Terms numbers and defers to the Terms', () => {
    render(<AboutPage />);

    const card = screen.getByTestId('about-ownership-change');
    expect(within(card).getByRole('heading', { name: 'If our ownership changes' })).toBeInTheDocument();
    const items = within(card).getAllByRole('listitem');
    expect(items).toHaveLength(OWNERSHIP_CHANGE_POINTS.length);
    OWNERSHIP_CHANGE_POINTS.forEach((point, i) => expect(items[i]).toHaveTextContent(point.lead + point.rest));
    expect(OWNERSHIP_CHANGE_SUMMARY).toContain(`at least ${NOTICE_DAYS} days before`);
    expect(OWNERSHIP_CHANGE_SUMMARY).toContain(`account owner of every active account`);
    expect(OWNERSHIP_CHANGE_SUMMARY).toContain(`within ${LATE_NOTICE_DAYS} days if it's out of our control`);
    expect(OWNERSHIP_CHANGE_SUMMARY).toContain(`Cancel within ${CANCEL_WINDOW_DAYS} days`);
    expect(card).toHaveTextContent(TERMS_CONTROL);
    expect(within(card).getByRole('link', { name: 'Read it in our Terms' })).toHaveAttribute(
      'href',
      '/terms#ownership-change',
    );
  });

  it('ends with the trial ask', () => {
    const { container } = render(<AboutPage />);

    const cta = container.querySelector<HTMLElement>('[data-placement="about_end"]');
    expect(cta).not.toBeNull();
    expect(within(cta as HTMLElement).getByRole('link', { name: 'Start your free trial' })).toHaveAttribute(
      'href',
      'https://app.dovewatch.com/signup/plan',
    );
  });

  it('has its own title, canonical and share image', () => {
    expect(metadata.title).toEqual({ absolute: 'About DoveWatch' });
    expect(metadata.alternates).toEqual({ canonical: '/about' });
    expect(metadata.openGraph).toMatchObject({
      url: '/about',
      siteName: 'DoveWatch',
      images: [expect.objectContaining({ url: '/opengraph-image.png' })],
    });
  });
});
