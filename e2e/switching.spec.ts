import { test, expect } from './fixtures';
import { appLinks } from '../src/lib/app-links';
import { SWITCHING_REQUEST } from '../src/lib/switching-copy';

test('copy button puts the request on the clipboard', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/switching');
  await page.getByRole('button', { name: 'Decline' }).click();

  const button = page.getByRole('button', { name: 'Copy request' });
  expect((await button.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await button.click();

  await expect(page.getByRole('button', { name: 'Copied' })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    SWITCHING_REQUEST.paragraphs.join('\n\n'),
  );
});

test('footer link reaches the switching page and its sections', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Decline' }).click();

  await page.getByRole('contentinfo').getByRole('link', { name: 'Switching to DoveWatch' }).click();

  await expect(page).toHaveURL(/\/switching$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Switching to DoveWatch' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Start your free trial' }).last()).toHaveAttribute(
    'href',
    appLinks.trial,
  );
  await page.getByRole('link', { name: 'See what comes over' }).click();
  await expect(page.getByRole('heading', { level: 2, name: 'What comes over' })).toBeInViewport();
});

test('the move starts a contact request that comes back to the switching page', async ({ page }) => {
  await page.route('**/contact-sales', (route) => route.fulfill({ status: 201, body: '{}' }));
  await page.goto('/switching');
  await page.getByRole('button', { name: 'Decline' }).click();

  await page.getByRole('link', { name: 'Talk to us about your move' }).click();
  await expect(page).toHaveURL(/\/contact\?topic=switching$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Talk to us about your move' })).toBeVisible();
  await expect(page.getByLabel(/Anything else we should know/)).toHaveValue(/Our cases go back to: $/);
  await expect(page.getByLabel('Number of locations')).toHaveValue('1');

  await page.getByLabel('Your name').fill('Jane Doe');
  await page.getByLabel('Work email').fill('jane@example.com');
  await page.getByLabel('Funeral home name').fill('Doe Family Funeral Home');
  await page.getByLabel(/What do you use today/).selectOption('osiris');
  const request = page.waitForRequest('**/contact-sales');
  await page.getByRole('button', { name: 'Send', exact: true }).click();
  expect((await request).postDataJSON()).not.toHaveProperty('topic');

  await expect(
    page.getByText("Thanks. We'll email you within one business day to plan your move."),
  ).toBeVisible();
  await expect(page.getByRole('link', { name: /See how moving your records works/ })).toHaveCount(0);
  await page.getByRole('link', { name: 'Back to how switching works' }).click();
  await expect(page).toHaveURL(/\/switching$/);
});

test('a home that names another system is shown the way to the switching page', async ({ page }) => {
  await page.route('**/contact-sales', (route) => route.fulfill({ status: 201, body: '{}' }));
  await page.goto('/contact');
  await page.getByRole('button', { name: 'Decline' }).click();

  await page.getByLabel('Your name').fill('Jane Doe');
  await page.getByLabel('Work email').fill('jane@example.com');
  await page.getByLabel('Funeral home name').fill('Doe Family Funeral Home');
  await page.getByLabel('Number of locations').fill('1');
  await page.getByLabel(/What do you use today/).selectOption('passare');
  await page.getByRole('button', { name: 'Send to sales' }).click();

  const link = page.getByRole('link', { name: /See how moving your records works/ });
  expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await link.click();
  await expect(page).toHaveURL(/\/switching$/);
});
