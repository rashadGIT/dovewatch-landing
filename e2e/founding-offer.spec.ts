import type { Page } from '@playwright/test';
import { test, expect } from './fixtures';

const SCREENSHOT_DIR = process.env.FOUNDING_SCREENSHOT_DIR;

const OPEN_OFFER = {
  active: true,
  cap: 25,
  open: 23,
  claimed: 2,
  endsAt: '2027-07-01T04:59:00.000Z',
  percentOff: 25,
};

async function stubOffer(page: Page, body: unknown, status = 200) {
  await page.route('**/signup/plans/founding-offer', (route) =>
    route.fulfill({
      status,
      contentType: 'application/json',
      headers: { 'access-control-allow-origin': '*' },
      body: JSON.stringify(body),
    }),
  );
}

async function shot(page: Page, name: string) {
  if (SCREENSHOT_DIR) {
    const band = page.getByTestId('founding-offer');
    if ((await band.count()) > 0) await band.first().scrollIntoViewIfNeeded();
    await page.screenshot({ path: `${SCREENSHOT_DIR}/landing-${name}.png` });
  }
}

test.describe('Founding 25 band', () => {
  test('before 5 are claimed it says "Limited to the first 25 homes" on home and pricing', async ({
    page,
  }) => {
    await stubOffer(page, OPEN_OFFER);

    await page.goto('/');
    const band = page.getByTestId('founding-offer');
    await expect(band).toContainText(
      'Founding homes: 25% off your plan for as long as your subscription stays active.',
    );
    await expect(band.getByRole('status')).toHaveText(
      'Limited to the first 25 homes · offer ends June 30, 2027.',
    );
    await expect(band).toContainText(
      'After your 14-day free trial · card required · if a founding spot is still open when your trial starts.',
    );
    await shot(page, 'home-limited');

    await page.goto('/pricing');
    await expect(page.getByTestId('founding-offer').getByRole('status')).toHaveText(
      'Limited to the first 25 homes · offer ends June 30, 2027.',
    );
    await shot(page, 'pricing-limited');
  });

  test('from 5 claimed it counts the spots open, and links to the terms', async ({ page }) => {
    await stubOffer(page, { ...OPEN_OFFER, claimed: 9, open: 16 });

    await page.goto('/pricing');
    const band = page.getByTestId('founding-offer');
    await expect(band.getByRole('status')).toHaveText('16 of 25 spots open · offer ends June 30, 2027.');
    await shot(page, 'pricing-count');

    await band.getByRole('link', { name: 'Founding discount terms' }).click();
    await expect(page).toHaveURL(/\/terms#founding-discount$/);
    await expect(page.getByRole('heading', { level: 2, name: /Founding discount/ })).toBeVisible();
    await expect(page.locator('#founding-discount')).toContainText('11:59 pm Central');
  });

  test('renders nothing when the offer is closed', async ({ page }) => {
    // The fixture's default stub is the closed offer.
    await page.goto('/pricing');
    await expect(page.getByRole('heading', { level: 2, name: 'Starter' })).toBeVisible();
    await expect(page.getByTestId('founding-offer')).toHaveCount(0);
    await shot(page, 'pricing-closed');
  });

  test('renders nothing past the deadline, even if the API still says active', async ({ page }) => {
    await stubOffer(page, { ...OPEN_OFFER, endsAt: '2020-07-01T04:59:00.000Z' });

    await page.goto('/pricing');
    await expect(page.getByRole('heading', { level: 2, name: 'Starter' })).toBeVisible();
    await expect(page.getByTestId('founding-offer')).toHaveCount(0);
  });

  test('renders nothing when the request fails', async ({ page }) => {
    await stubOffer(page, { message: 'Internal server error' }, 500);

    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.getByTestId('starting-price').first()).toBeVisible();
    await expect(page.getByTestId('founding-offer')).toHaveCount(0);
  });

  test.describe('on a 360px phone', () => {
    test.use({ viewport: { width: 360, height: 780 } });

    test('the band wraps inside the screen with no sideways scroll', async ({ page }) => {
      await stubOffer(page, { ...OPEN_OFFER, claimed: 12, open: 13 });

      await page.goto('/pricing');
      const band = page.getByTestId('founding-offer');
      await expect(band.getByRole('status')).toHaveText('13 of 25 spots open · offer ends June 30, 2027.');

      const box = await band.boundingBox();
      expect(box).not.toBeNull();
      expect(box!.x).toBeGreaterThanOrEqual(0);
      expect(box!.x + box!.width).toBeLessThanOrEqual(360);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
      await shot(page, 'mobile-360');
    });
  });
});
