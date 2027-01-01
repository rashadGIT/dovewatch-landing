import {
  formatPrice,
  getPlans,
  resetPlansCache,
  startingPriceCents,
  trialDaysOf,
} from '@/lib/plans-api';

const PLANS = [{ tier: 'starter', label: 'Starter', priceCents: 9900, seatLimit: 5 }];

describe('plans-api', () => {
  beforeEach(() => resetPlansCache());

  it('shares one request between two callers', async () => {
    global.fetch = jest.fn().mockResolvedValue({ ok: true, json: async () => PLANS } as Response);

    const [a, b] = await Promise.all([getPlans(), getPlans()]);

    expect(a).toEqual(PLANS);
    expect(b).toBe(a);
    expect(global.fetch).toHaveBeenCalledTimes(1);
    await getPlans();
    expect(global.fetch).toHaveBeenCalledTimes(1);
  });

  // Law 29: a closed service answers [], and nothing else should crash the page.
  it.each([[[]], [{ closed: true }], [null], ['nope']])('reads %j as no plans', async (body) => {
    global.fetch = jest.fn().mockResolvedValue({ ok: true, json: async () => body } as Response);
    await expect(getPlans()).resolves.toEqual([]);
  });

  it('retries after an error instead of caching it', async () => {
    global.fetch = jest
      .fn()
      .mockResolvedValueOnce({ ok: false, status: 500 } as Response)
      .mockResolvedValueOnce({ ok: true, json: async () => PLANS } as Response);

    await expect(getPlans()).rejects.toThrow('Failed to load plans: 500');
    await expect(getPlans()).resolves.toEqual(PLANS);
    expect(global.fetch).toHaveBeenCalledTimes(2);
  });

  it('resetPlansCache makes the next call fetch again', async () => {
    global.fetch = jest.fn().mockResolvedValue({ ok: true, json: async () => PLANS } as Response);
    await getPlans();
    resetPlansCache();
    await getPlans();
    expect(global.fetch).toHaveBeenCalledTimes(2);
  });

  it('formats prices with a thousands separator and no cents', () => {
    expect(formatPrice(9900)).toBe('$99');
    expect(formatPrice(249000)).toBe('$2,490');
    expect(formatPrice(1234500)).toBe('$12,345');
  });

  it('finds the lowest price, null for an empty list, and the trial length with a fallback', () => {
    expect(startingPriceCents([])).toBeNull();
    expect(
      startingPriceCents([
        { ...PLANS[0]!, tier: 'growth', priceCents: 24900 },
        { ...PLANS[0]!, priceCents: 9900 },
      ] as never),
    ).toBe(9900);
    expect(trialDaysOf([])).toBe(14);
    expect(trialDaysOf([{ ...PLANS[0]!, trialDays: 30 }] as never)).toBe(30);
  });
});
