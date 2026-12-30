import { getTestimonials, resetTestimonialsCache } from '@/lib/testimonials-api';
import { directorQuote, familyQuote } from './testimonial-fixtures';

const respond = (body: unknown) => ({ ok: true, json: async () => body }) as Response;

describe('testimonials-api', () => {
  beforeEach(() => resetTestimonialsCache());

  it('shares one request per placement', async () => {
    global.fetch = jest.fn().mockResolvedValue(respond({ quotes: [familyQuote] }));

    const [a, b] = await Promise.all([getTestimonials('why'), getTestimonials('why')]);
    await getTestimonials('tour');

    expect(a).toEqual([familyQuote]);
    expect(b).toBe(a);
    expect((global.fetch as jest.Mock).mock.calls.map((c) => c[0])).toEqual([
      expect.stringMatching(/\/testimonials\/public\?placement=why$/),
      expect.stringMatching(/\/testimonials\/public\?placement=tour$/),
    ]);
  });

  it('does not keep a failure', async () => {
    global.fetch = jest
      .fn()
      .mockResolvedValueOnce({ ok: false, status: 500 } as Response)
      .mockResolvedValueOnce(respond({ quotes: [] }));

    await expect(getTestimonials('home')).rejects.toThrow('Failed to load testimonials: 500');
    await expect(getTestimonials('home')).resolves.toEqual([]);
  });

  it('reuses a response for 60 seconds, then asks again', async () => {
    jest.useFakeTimers();
    try {
      global.fetch = jest.fn().mockResolvedValue(respond({ quotes: [familyQuote] }));
      await getTestimonials('why');
      jest.advanceTimersByTime(59_999);
      await getTestimonials('why');
      expect(global.fetch).toHaveBeenCalledTimes(1);

      jest.advanceTimersByTime(1);
      await getTestimonials('why');
      expect(global.fetch).toHaveBeenCalledTimes(2);
    } finally {
      jest.useRealTimers();
    }
  });

  const director = directorQuote();
  const named = { ...director.credit, attribution: 'name_title_state' };
  it.each<[string, unknown]>([
    ['not an object', null],
    ['a bare array', []],
    ['no quotes list', { items: [] }],
    ['empty text', { quotes: [{ ...director, text: ' ' }] }],
    ['no credit', { quotes: [{ text: 'x', disclosures: [] }] }],
    ['an unknown credit kind', { quotes: [{ ...director, credit: { kind: 'vendor', state: 'OH' } }] }],
    ['an unknown attribution', { quotes: [{ ...director, credit: { ...director.credit, attribution: 'all' } }] }],
    ['no state', { quotes: [{ ...director, credit: { ...director.credit, state: null } }] }],
    ['an unknown relationship', { quotes: [{ ...familyQuote, credit: { ...familyQuote.credit, relationship: 'boss' } }] }],
    ['an unknown feature', { quotes: [{ ...familyQuote, credit: { ...familyQuote.credit, feature: 'toString' } }] }],
    ['an unknown disclosure code', { quotes: [{ ...director, disclosures: ['mystery'] }] }],
    ['no disclosures list', { quotes: [{ ...director, disclosures: undefined }] }],
    ['a family quote with a disclosure', { quotes: [{ ...familyQuote, disclosures: ['promo'] }] }],
    ['a repeated disclosure code', { quotes: [{ ...director, disclosures: ['promo', 'promo'] }] }],
    ['name_title_state without a name', { quotes: [{ ...director, credit: { ...named, name: null } }] }],
    ['name_title_state with a blank name', { quotes: [{ ...director, credit: { ...named, name: ' ' } }] }],
    ['full without a name', { quotes: [{ ...director, credit: { ...director.credit, name: null } }] }],
    ['full without a home', { quotes: [{ ...director, credit: { ...director.credit, home: null } }] }],
  ])('rejects %s', async (_label, body) => {
    global.fetch = jest.fn().mockResolvedValue(respond(body));
    await expect(getTestimonials('home')).rejects.toThrow('Unexpected testimonials response');
  });
});
