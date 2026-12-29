import { test, expect } from './fixtures';

// Law 29: /your-data and the places that lead to it.
const SHOTS = process.env.SCREENSHOT_DIR;
const SIZES = [
  { name: 'phone', width: 360, height: 800 },
  { name: 'desktop', width: 1280, height: 900 },
];

for (const size of SIZES) {
  test.describe(`your data at ${size.width}px`, () => {
    test.beforeEach(async ({ page }) => {
      await page.setViewportSize(size);
      await page.goto('/');
      await page.getByRole('button', { name: 'Decline' }).click();
    });

    test('the footer leads to the page, which fits the screen', async ({ page }) => {
      const link = page.getByRole('navigation', { name: 'Legal' }).getByRole('link', { name: 'Your data' });
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await link.click();

      await expect(page).toHaveURL(/\/your-data$/);
      await expect(page.getByRole('heading', { level: 1, name: 'Your records, start to finish' })).toBeVisible();
      await expect(page.getByRole('heading', { level: 2 })).toHaveText([
        'At a glance',
        'What if DoveWatch closes?',
        'What if DoveWatch closes suddenly?',
        'What if I deleted my account?',
        'What if DoveWatch is sold?',
        "What we can't promise",
      ]);
      await expect(page.getByRole('main')).not.toContainText(/read-only/i);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
      if (SHOTS) await page.screenshot({ path: `${SHOTS}/your-data-${size.name}.png`, fullPage: true });
    });

    test('the page links to the closing section of the Terms', async ({ page }) => {
      await page.goto('/your-data');
      await page.getByRole('link', { name: 'Read that part of our Terms' }).click();
      await expect(page).toHaveURL(/\/terms#closing$/);
      await expect(page.getByRole('heading', { level: 2, name: /If we stop providing the Service/ })).toBeInViewport();
      if (SHOTS) await page.screenshot({ path: `${SHOTS}/terms-closing-${size.name}.png` });
    });

    test('About and Pricing link to it from the records promise', async ({ page }) => {
      for (const [route, id] of [['/about', 'about-records'], ['/pricing', 'pricing-records']]) {
        await page.goto(route!);
        const card = page.getByTestId(id!);
        await expect(card).toContainText('or until DoveWatch closes (see Your data)');
        if (SHOTS) await card.screenshot({ path: `${SHOTS}/${id}-${size.name}.png` });
        await card.getByRole('link', { name: 'Your data' }).click();
        await expect(page).toHaveURL(/\/your-data$/);
      }
    });
  });
}
