import type { Page } from '@playwright/test';
import { test, expect } from './fixtures';

// Law 43. The quotes API is always stubbed; these quotes are made up.
const SHOTS = process.env.SCREENSHOT_DIR;

const director = (text: string, disclosures: string[] = []) => ({
  text,
  credit: {
    kind: 'director',
    attribution: 'full',
    name: 'Jane Smith',
    title: 'Owner',
    home: 'Smith Funeral Home',
    city: 'Dayton',
    state: 'OH',
  },
  disclosures,
});
const family = {
  text: 'Filling in the forms from home gave us room to breathe.',
  credit: { kind: 'family', nameOrInitial: 'Maria', relationship: 'daughter', state: 'GA', feature: 'portal' },
  disclosures: [],
};
const FOUR_NOTES = ['founding', 'promo', 'referral_reward', 'insider_friend_or_advisor'];
const SIX = [
  director('The checklist keeps our whole team on the same page, from the first call to the last task.', FOUR_NOTES),
  director('Families fill in the forms at home.', ['discount']),
  family,
  director('I can see what is still open on a case without asking anyone.', ['promo']),
  director('Our price list is easy to keep current.'),
  director('New staff found their way around on the first morning.'),
];

async function stubQuotes(page: Page, quotes: unknown[]) {
  await page.route('**/testimonials/public?*', (route) =>
    route.fulfill({
      contentType: 'application/json',
      headers: { 'access-control-allow-origin': '*' },
      body: JSON.stringify({ quotes }),
    }),
  );
}

async function visit(page: Page, path: string) {
  const answered = page.waitForResponse((r) => r.url().includes('/testimonials/public'));
  await page.goto(path);
  await answered;
  const decline = page.getByRole('button', { name: 'Decline' });
  if (await decline.isVisible()) await decline.click();
}

async function expectNoSidewaysScroll(page: Page) {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
}

async function shot(page: Page, name: string, target = page.getByTestId('testimonials')) {
  if (SHOTS) await target.screenshot({ path: `${SHOTS}/law43-${name}.png` });
}

const boxes = async (page: Page) =>
  Promise.all((await page.getByTestId('quote-card').all()).map(async (c) => (await c.boundingBox())!));

for (const size of [
  { name: 'desktop', width: 1280, height: 900 },
  { name: 'phone', width: 360, height: 780 },
]) {
  test.describe(`testimonials at ${size.width}px`, () => {
    test.use({ viewport: { width: size.width, height: size.height } });
    const phone = size.name === 'phone';

    test('home shows nothing with no quotes', async ({ page }) => {
      await stubQuotes(page, []);
      await visit(page, '/');
      await expect(page.getByRole('heading', { level: 2, name: 'Ready when you are.' })).toBeVisible();
      await expect(page.getByTestId('testimonials')).toHaveCount(0);
      if (SHOTS) await page.screenshot({ path: `${SHOTS}/law43-home-0-${size.name}.png`, fullPage: true });
    });

    test('home lays out 3 quotes', async ({ page }) => {
      await stubQuotes(page, SIX.slice(0, 3));
      await visit(page, '/');
      await expect(page.getByRole('heading', { level: 2, name: 'In their own words' })).toBeVisible();
      const b = await boxes(page);
      expect(b).toHaveLength(3);
      if (phone) {
        expect(b[1]!.y).toBeGreaterThan(b[0]!.y + b[0]!.height);
      } else {
        // A 4-note card beside plain ones: same top, same height.
        for (const box of b) {
          expect(box.y).toBeCloseTo(b[0]!.y, 0);
          expect(box.height).toBeCloseTo(b[0]!.height, 0);
        }
        // Notes of different lengths still end the same distance above the card's edge.
        const gaps = await page.getByTestId('quote-card').locator('ul').evaluateAll((lists) =>
          lists.map(
            (ul) => ul.closest('figure')!.getBoundingClientRect().bottom - ul.getBoundingClientRect().bottom,
          ),
        );
        expect(gaps).toHaveLength(2);
        expect(gaps[1]).toBeCloseTo(gaps[0]!, 0);
      }
      await expectNoSidewaysScroll(page);
      await shot(page, `home-3-${size.name}`);
    });

    test('home lays out 6 quotes', async ({ page }) => {
      await stubQuotes(page, SIX);
      await visit(page, '/');
      const visible = page.getByTestId('quote-card').filter({ visible: true });
      const more = page.getByRole('button', { name: 'Show 3 more' });
      if (phone) {
        await expect(visible).toHaveCount(3);
        await shot(page, `home-6-folded-${size.name}`);
        expect((await more.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await more.click();
        await expect(more).toHaveCount(0);
        await expect(page.getByTestId('quote-card').nth(3)).toBeFocused();
      } else {
        await expect(more).toBeHidden();
        const b = await boxes(page);
        expect(b[3]!.x).toBeCloseTo(b[0]!.x, 0);
        expect(b[3]!.y).toBeGreaterThan(b[0]!.y);
      }
      await expect(visible).toHaveCount(6);
      await expectNoSidewaysScroll(page);
      await shot(page, `home-6-${size.name}`);
    });

    test('pricing shows 2 quotes between the plans and the records card', async ({ page }) => {
      await stubQuotes(page, [SIX[0], family]);
      await visit(page, '/pricing');
      await expect(page.getByTestId('quote-card')).toHaveCount(2);
      const [a, b] = await boxes(page);
      if (phone) expect(b!.y).toBeGreaterThan(a!.y + a!.height);
      else {
        expect(b!.y).toBeCloseTo(a!.y, 0);
        expect(b!.height).toBeCloseTo(a!.height, 0);
      }
      const section = (await page.getByTestId('testimonials').boundingBox())!;
      expect((await page.getByTestId('pricing-records').boundingBox())!.y).toBeGreaterThan(section.y);
      await expectNoSidewaysScroll(page);
      await shot(page, `pricing-2-${size.name}`);
    });

    test('why page shows its quotes before the trial buttons', async ({ page }) => {
      await stubQuotes(page, [family]);
      await visit(page, '/why-dovewatch');
      await expect(page.getByTestId('quote-card')).toHaveCount(1);
      await expectNoSidewaysScroll(page);
      await shot(page, `why-1-${size.name}`);
    });

    test('tour end card shows one compact quote', async ({ page }) => {
      await stubQuotes(page, [SIX[0]]);
      await visit(page, '/tour');
      await page.getByRole('button', { name: /^Go to step 7:/ }).click();
      await page.getByRole('button', { name: 'See it with your prices' }).click();
      const quote = page.getByTestId('tour-testimonial');
      await expect(quote).toBeVisible();
      const replay = page.getByRole('button', { name: 'Replay the tour' });
      expect((await replay.boundingBox())!.y).toBeGreaterThan((await quote.boundingBox())!.y);
      await expectNoSidewaysScroll(page);
      await shot(page, `tour-end-${size.name}`, quote.locator('..'));
    });
  });
}

test.describe('testimonials at 900px', () => {
  test.use({ viewport: { width: 900, height: 900 } });

  test('6 quotes start as 3 stacked cards with "Show 3 more"', async ({ page }) => {
    await stubQuotes(page, SIX);
    await visit(page, '/');
    const visible = page.getByTestId('quote-card').filter({ visible: true });
    await expect(visible).toHaveCount(3);
    const more = page.getByRole('button', { name: 'Show 3 more' });
    await expect(more).toBeVisible();
    const [a, b] = await boxes(page);
    expect(b!.y).toBeGreaterThan(a!.y + a!.height);
    await expectNoSidewaysScroll(page);
    await shot(page, 'home-6-folded-900');
    await more.click();
    await expect(visible).toHaveCount(6);
  });
});
