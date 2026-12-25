import { test, expect } from './fixtures';
import { appLinks } from '../src/lib/app-links';

test('tour walks through all seven steps to the walkthrough CTA', async ({ page }) => {
  await page.goto('/tour');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.getByTestId('sample-label')).toBeVisible();
  await expect(page.getByRole('heading', { level: 2, name: 'A family starts online' })).toBeVisible();

  await page.getByRole('button', { name: 'Next', exact: true }).click();
  await expect(page.getByRole('heading', { level: 2, name: 'The case builds itself' })).toBeVisible();
  await page.keyboard.press('ArrowRight');
  await expect(
    page.getByRole('heading', { level: 2, name: 'Nothing slips through' }),
  ).toBeVisible();
  await page.keyboard.press('ArrowLeft');
  await expect(page.getByRole('heading', { level: 2, name: 'The case builds itself' })).toBeVisible();

  const skip = page.getByRole('link', { name: 'Skip ahead: get a 15-minute walkthrough' });
  await expect(skip).toHaveAttribute('href', '/contact?topic=walkthrough');
  await expect(page.getByText('laid out the FTC way')).toHaveCount(0);

  await page.getByRole('button', { name: /Go to step 7/ }).click();
  await page.getByRole('button', { name: 'See it with your prices' }).click();
  await expect(page.getByRole('link', { name: /Skip ahead/ })).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'Start your free trial' })).toHaveAttribute(
    'href',
    appLinks.trial,
  );
  await expect(page.getByText('Or try it yourself: 14 days free, from $99 a month.')).toBeVisible();
  const cta = page.getByRole('link', { name: 'Get a 15-minute walkthrough', exact: true });
  await expect(cta).toHaveAttribute('href', '/contact?topic=walkthrough');
  await cta.click();
  await expect(page).toHaveURL(/\/contact\?topic=walkthrough$/);
  await expect(
    page.getByRole('heading', { level: 1, name: 'Get a 15-minute walkthrough' }),
  ).toBeVisible();
  await expect(page.getByLabel(/anything else we should know/i)).toHaveValue(/15-minute walkthrough/);
  await expect(page.getByLabel('Link to your price list (optional)')).toBeVisible();
  await expect(page.getByLabel('Number of locations')).toHaveValue('1');

  await page.route('**/contact-sales', (route) => route.fulfill({ status: 201, body: '{}' }));
  await page.getByLabel('Your name').fill('Jane Doe');
  await page.getByLabel('Work email').fill('jane@example.com');
  await page.getByLabel('Funeral home name').fill('Doe FH');
  const req = page.waitForRequest('**/contact-sales');
  await page.getByRole('button', { name: 'Request my walkthrough' }).click();
  const body = JSON.parse((await req).postData()!);
  expect(body.locationCount).toBe(1);
  await expect(page.getByRole('heading', { name: 'Walkthrough requested' })).toBeVisible();
  await page.getByRole('link', { name: 'Back to the tour' }).click();
  await expect(page).toHaveURL(/\/tour$/);
});

test('arrow keys are ignored while typing in a field or using the header', async ({ page }) => {
  await page.goto('/tour');
  await page.getByRole('banner').getByRole('link').first().focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('heading', { level: 2, name: 'A family starts online' })).toBeVisible();
  await page.getByRole('button', { name: 'Next', exact: true }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('heading', { level: 2, name: 'The case builds itself' })).toBeVisible();
});

test.describe('on a phone', () => {
  // A real phone: touch screen (pointer: coarse), so the arrow-key tip is hidden.
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  test('the tour shows the title above the image and is reachable from the menu', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('banner').getByRole('button', { name: 'Menu' }).click();
    await page.getByRole('navigation', { name: 'Mobile' }).getByRole('link', { name: 'Tour' }).click();
    await expect(page).toHaveURL(/\/tour$/);

    const frame = page.getByTestId('tour-frame');
    const title = page.getByRole('heading', { level: 2, name: 'A family starts online' });
    await expect(frame).toBeVisible();
    const f = (await frame.boundingBox())!;
    const t = (await title.boundingBox())!;
    expect(t.y + t.height).toBeLessThanOrEqual(f.y);
    await expect(page.getByText('Step 1 of 7')).toBeInViewport();
    await expect(page.getByText(/arrow keys/)).toBeHidden();
    await page.getByRole('button', { name: 'Next', exact: true }).click();
    await expect(page.getByRole('heading', { level: 2, name: 'The case builds itself' })).toBeVisible();
  });
});
