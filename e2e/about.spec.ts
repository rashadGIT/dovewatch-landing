import { test, expect } from './fixtures';

// The cookie banner sits over the bottom of the page until it's answered, so
// answer it first in every test.
test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Decline' }).click();
});

// Law 20: the About page states who owns DoveWatch. It is reached from the
// home page's independence section, the Why page and the footer.

test('home independence section leads to the About page', async ({ page }) => {
  await page.goto('/');

  const section = page.getByTestId('independence');
  await expect(section.getByRole('heading', { name: 'Independent, like you' })).toBeVisible();
  await expect(section).toContainText('Founder-owned, with no outside investors.');

  await section.getByRole('link', { name: /How we're owned/ }).click();
  await expect(page).toHaveURL(/\/about$/);
  await expect(page.getByRole('heading', { level: 1, name: 'About DoveWatch' })).toBeVisible();
  await expect(page.getByTestId('about-who')).toContainText('Rashad, founder · Built in Texas');
  await expect(page.getByTestId('about-owned')).toContainText('AutoMagicLy LLC');
  await expect(page.getByTestId('about-owned')).toContainText('no outside investors');
});

test('the Why page card and the footer both link to About', async ({ page }) => {
  await page.goto('/why-dovewatch');
  await page.getByTestId('independence-card').getByRole('link', { name: "How we're owned" }).click();
  await expect(page).toHaveURL(/\/about$/);

  await page.goto('/pricing');
  await page.getByRole('contentinfo').getByRole('link', { name: 'About', exact: true }).click();
  await expect(page).toHaveURL(/\/about$/);
});

test('About reads cleanly on a phone, with nothing wider than the screen', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/about');

  await expect(page.getByRole('heading', { level: 1, name: 'About DoveWatch' })).toBeVisible();
  for (const id of ['about-who', 'about-owned', 'about-ownership-change', 'about-records']) {
    await expect(page.getByTestId(id)).toBeVisible();
  }
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
  await expect(page.getByRole('link', { name: 'Start your free trial' })).toBeVisible();
});

test('the About summary links to the full promise in the Terms', async ({ page }) => {
  await page.goto('/about');

  const card = page.getByTestId('about-ownership-change');
  await expect(card).toContainText('at least 60 days before');
  await expect(card).toContainText('the Terms control');
  await card.getByRole('link', { name: 'Read it in our Terms' }).click();

  await expect(page).toHaveURL(/\/terms#ownership-change$/);
  const section = page.locator('section#ownership-change');
  await expect(section.getByRole('heading', { name: /If our ownership changes/ })).toBeInViewport();
  await expect(section).toContainText('Owner-Founder');
});
