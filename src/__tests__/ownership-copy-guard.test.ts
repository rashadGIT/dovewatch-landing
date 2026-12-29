/**
 * Law 20 copy guard. The ownership claims are statements of fact, so their
 * wording matters legally as well as in tone (research:
 * docs/research/2026-12-25-independent-positioning). This checks only the
 * strings Law 20 added: existing copy rightly says "Never miss a step" and
 * "Only a funeral director can sign one off", which these rules would flag.
 */
import { render } from '@testing-library/react';
import { createElement } from 'react';
import * as ownership from '@/lib/ownership';
import * as aboutCopy from '@/lib/about-copy';
import * as recordsCopy from '@/lib/records-copy';
import PricingPage from '@/app/pricing/page';
import AboutPage, { metadata as aboutMetadata } from '@/app/about/page';
import HomePage from '@/app/page';
import WhyDoveWatchPage from '@/app/why-dovewatch/page';
import YourDataPage, { metadata as yourDataMetadata } from '@/app/your-data/page';
import { YourData } from '@/components/your-data';
import { resetPlansCache } from '@/lib/plans-api';
import { resetFoundingOfferCache } from '@/lib/founding-offer-api';
import { COMPETITOR_PRODUCTS } from '@/lib/competitors';

// Every product the contact form lists ("Tribute (FrontRunner)" gives both
// names), plus owners the research named.
const PRODUCT_NAMES = COMPETITOR_PRODUCTS.filter((p) => !['paper_spreadsheets', 'other'].includes(p.value))
  .flatMap((p) => p.label.split(/[()]/))
  .map((name) => name.trim())
  .filter((name) => name && name !== 'Tribute');
const OWNER_NAMES = ['Batesville', 'Tukios', 'Kindred', 'FDLIC', 'Carlyle', 'Vista', 'LongRange', 'Directors Investment Group'];
const escape = (name: string) => name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const NAMES = new RegExp(`(?<![\\w])(${[...PRODUCT_NAMES, ...OWNER_NAMES].map(escape).join('|')})(?![\\w])`);

const BANNED: Array<[string, RegExp]> = [
  ['bare "no investors" (say "no outside investors")', /\bno investors\b/i],
  // "read-only" is a plain description of the account, not a claim.
  ['"only"', /(?<![\w-])only(?![\w-])/i],
  ['"100%"', /100(%| ?percent)/i],
  ['"chain"', /\bchains?\b/i],
  ['"corporate"', /\bcorporate\b/i],
  ['"unlike"', /\bunlike\b/i],
  ['"never" / "ever" / "forever"', /\b(never|ever|forever)\b/i],
  ['docs/16 vocabulary', /\b(software|platform|saas|cloud[- ]based|automat(ion|ed))\b/i],
  ['"AI"', /\bAI\b/],
  // Case-sensitive whole words, so "tribute video" and "gather" don't trip it.
  ['a competitor or its owner', NAMES],
  ['Tribute (the company)', /\bTribute(?! [Vv]ideo)\b/],
];

function expectClean(label: string, text: string) {
  for (const [rule, pattern] of BANNED) {
    if (pattern.test(text)) {
      throw new Error(`${label} breaks the ${rule} rule: "${text}"`);
    }
  }
}

function strings(module: Record<string, unknown>): string[] {
  return Object.values(module).filter((value): value is string => typeof value === 'string');
}

describe('Law 20 ownership copy guard', () => {
  beforeEach(() => {
    resetPlansCache();
    resetFoundingOfferCache();
    global.fetch = jest.fn().mockResolvedValue({ ok: true, json: async () => [] } as Response);
  });

  it('the rules catch what they are meant to catch', () => {
    expect(() => expectClean('probe', 'We have no investors.')).toThrow();
    expect(() => expectClean('probe', 'The only truly independent choice.')).toThrow();
    expect(() => expectClean('probe', 'Not like Passare.')).toThrow();
    expect(() => expectClean('probe', 'Unlike Tribute, we')).toThrow();
    expect(() => expectClean('probe', 'We will never sell.')).toThrow();
    expect(() => expectClean('probe', 'Independent software.')).toThrow();
    expect(() => expectClean('probe', 'Our only revenue is what homes pay.')).toThrow();
    expect(() => expectClean('probe', 'Cloud based and automated.')).toThrow();
    expect(() => expectClean('probe', 'Better than 1Director or SRS Computing.')).toThrow();
    expect(() => expectClean('probe', 'Moving off FrontRunner?')).toThrow();
    expect(() => expectClean('probe', '100 percent ours.')).toThrow();
    expect(() => expectClean('probe', 'The account is read-only.')).not.toThrow();
    expect(() => expectClean('probe', 'Make a tribute video for any family.')).not.toThrow();
    expect(() => expectClean('probe', 'Families gather here. Ownership facts last confirmed.')).not.toThrow();
    expect(() => expectClean('probe', 'AutoMagicLy LLC has no outside investors.')).not.toThrow();
  });

  it('every ownership and About string is clean', () => {
    for (const text of [...strings(ownership), ...strings(aboutCopy)]) {
      expectClean('ownership.ts / about-copy.ts', text);
    }
    expectClean('About description', String(aboutMetadata.description));
  });

  it('every "Your records stay yours" string (Law 11) is clean', () => {
    const texts = [
      ...strings(recordsCopy),
      ...Object.values(recordsCopy).flatMap((value) => (Array.isArray(value) ? value : [])),
    ];
    expect(texts.length).toBeGreaterThanOrEqual(5);
    for (const text of texts) {
      expectClean('records-copy.ts', text);
      // Records, not "data" or "export" (research: docs/research/2026-12-26-law11-leaving).
      // "Your data" is the name of the page the Law 29 carve-out links to.
      expect(text.replace(recordsCopy.SEE_YOUR_DATA, '')).not.toMatch(/\b(data|exports?|migration)\b/i);
    }
  });

  it('the rendered pricing records block is clean', () => {
    const { getByTestId } = render(createElement(PricingPage));
    expectClean('pricing records block', getByTestId('pricing-records').textContent ?? '');
  });

  it('the rendered About page is clean', () => {
    const { container } = render(createElement(AboutPage));
    expectClean('About page', container.textContent ?? '');
  });

  it('the home independence section and the Why card are clean', () => {
    const home = render(createElement(HomePage));
    expectClean('home section', home.getByTestId('independence').textContent ?? '');
    home.unmount();

    const why = render(createElement(WhyDoveWatchPage));
    expectClean('Why card', why.getByTestId('independence-card').textContent ?? '');
  });

  // Law 29: /your-data takes the same list, plus no "guarantee".
  describe('/your-data', () => {
    const GUARANTEE = /\bguarantee[sd]?\b/i;
    const check = (label: string, value: string) => {
      expectClean(label, value);
      expect(value).not.toMatch(GUARANTEE);
    };

    it('the rules match whole words', () => {
      expect('We guarantee it, as guaranteed.').toMatch(GUARANTEE);
      expect(() => expectClean('probe', 'whatever happens, every time, view-only')).not.toThrow();
    });

    it('the page and its description are clean, with the switches off and on', () => {
      check('/your-data description', String(yourDataMetadata.description));
      const off = render(createElement(YourDataPage));
      check('/your-data', off.container.textContent ?? '');
      off.unmount();
      const on = render(
        createElement(YourData, { stewardNamed: true, reserveFunded: true, custodyDeletionConfirmed: true }),
      );
      check('/your-data, switches on', on.container.textContent ?? '');
    });
  });
});
