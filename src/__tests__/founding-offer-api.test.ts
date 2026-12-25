import {
  formatOfferEnd,
  getFoundingOffer,
  isOfferShowable,
  resetFoundingOfferCache,
  spotsLine,
  type FoundingOffer,
} from '@/lib/founding-offer-api';

const OFFER: FoundingOffer = {
  active: true,
  cap: 25,
  open: 22,
  claimed: 3,
  endsAt: '2027-07-01T04:59:00.000Z',
  percentOff: 25,
};
const BEFORE_END = new Date('2027-01-15T12:00:00Z');

describe('founding-offer-api', () => {
  beforeEach(() => resetFoundingOfferCache());

  it('fetches the public route once and shares the result', async () => {
    global.fetch = jest.fn().mockResolvedValue({ ok: true, json: async () => OFFER } as Response);

    const [a, b] = await Promise.all([getFoundingOffer(), getFoundingOffer()]);

    expect(a).toEqual(OFFER);
    expect(b).toBe(a);
    expect(global.fetch).toHaveBeenCalledTimes(1);
    expect((global.fetch as jest.Mock).mock.calls[0][0]).toMatch(/\/signup\/plans\/founding-offer$/);
  });

  it('retries after an error instead of caching it', async () => {
    global.fetch = jest
      .fn()
      .mockResolvedValueOnce({ ok: false, status: 503 } as Response)
      .mockResolvedValueOnce({ ok: true, json: async () => OFFER } as Response);

    await expect(getFoundingOffer()).rejects.toThrow('Failed to load founding offer: 503');
    await expect(getFoundingOffer()).resolves.toEqual(OFFER);
  });

  it('rejects a response of the wrong shape', async () => {
    global.fetch = jest.fn().mockResolvedValue({ ok: true, json: async () => [] } as Response);
    await expect(getFoundingOffer()).rejects.toThrow('Unexpected founding offer response');
  });

  it.each([
    ['a non-finite cap', { ...OFFER, cap: Infinity }],
    ['a fractional cap', { ...OFFER, cap: 25.5 }],
    ['a NaN open count', { ...OFFER, open: NaN }],
    ['a negative open count', { ...OFFER, open: -1 }],
    ['more open than the cap', { ...OFFER, open: 26 }],
    ['a non-finite claimed count', { ...OFFER, claimed: Infinity }],
  ])('rejects %s', async (_label, body) => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      // JSON can't carry NaN/Infinity, but the check must not rely on that.
      json: async () => body,
    } as Response);
    await expect(getFoundingOffer()).rejects.toThrow('Unexpected founding offer response');
  });

  it('says "Limited to the first 25 homes" until 5 are claimed, then counts open spots', () => {
    expect(spotsLine({ ...OFFER, claimed: 0, open: 25 })).toBe('Limited to the first 25 homes');
    expect(spotsLine({ ...OFFER, claimed: 4, open: 21 })).toBe('Limited to the first 25 homes');
    expect(spotsLine({ ...OFFER, claimed: 5, open: 20 })).toBe('20 of 25 spots open');
    expect(spotsLine({ ...OFFER, claimed: 24, open: 1 })).toBe('1 of 25 spots open');
  });

  it('shows the deadline as a plain Central date', () => {
    expect(formatOfferEnd('2027-07-01T04:59:00.000Z')).toBe('June 30, 2027');
  });

  it('is showable only when active, priced, open and before the deadline', () => {
    expect(isOfferShowable(OFFER, BEFORE_END)).toBe(true);
    expect(isOfferShowable({ ...OFFER, active: false }, BEFORE_END)).toBe(false);
    expect(isOfferShowable({ ...OFFER, percentOff: null }, BEFORE_END)).toBe(false);
    expect(isOfferShowable({ ...OFFER, percentOff: 20 }, BEFORE_END)).toBe(false);
    expect(isOfferShowable({ ...OFFER, open: 0, claimed: 25 }, BEFORE_END)).toBe(false);
    expect(isOfferShowable(OFFER, new Date('2027-07-01T05:00:00Z'))).toBe(false);
    expect(isOfferShowable({ ...OFFER, endsAt: 'not a date' }, BEFORE_END)).toBe(false);
  });
});
