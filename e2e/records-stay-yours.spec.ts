import { test, expect } from './fixtures';

// Law 11: "Your records stay yours" on /pricing, beside every trial button,
// and on About. Plans are stubbed by the fixture.
test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Decline' }).click();
});

test('pricing shows the records promise below the plans and under each trial button', async ({ page }) => {
  await page.goto('/pricing');

  const block = page.getByTestId('pricing-records');
  await expect(block.getByRole('heading', { name: 'Your records stay yours' })).toBeVisible();
  await expect(block).toContainText('Download your case files and documents in one file whenever you need them. No fee.');
  await expect(block).toContainText('Monthly or yearly billing. Cancel any time in Settings.');
  await expect(block).toContainText(
    'After your plan ends: 30 days view-only, then your records are kept until you ask us to delete them or until DoveWatch closes (see Your data). Deletion follows our Terms.',
  );

  const lines = page.getByTestId('trial-records-line');
  await expect(lines).toHaveCount(2);
  await expect(lines.first()).toHaveText('Your records stay yours. Download them from Settings.');
});

test('the home trial buttons carry the records line', async ({ page }) => {
  await page.goto('/');
  const hero = page.locator('[data-placement="hero"]');
  await expect(hero.getByTestId('trial-records-line')).toHaveText('Your records stay yours. Download them from Settings.');
});

test('About says records are kept until you ask us to delete them', async ({ page }) => {
  await page.goto('/about');
  await expect(page.getByTestId('about-records')).toContainText('Your records are kept until you ask us to delete them');
});

test('the pricing records block fits a phone', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/pricing');
  await expect(page.getByTestId('pricing-records')).toBeVisible();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});
