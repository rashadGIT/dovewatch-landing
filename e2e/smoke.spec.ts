import { test, expect, type Page } from '@playwright/test';
import { appLinks } from '../src/lib/app-links';

// The /pricing page fetches live data from the real backend (see
// plans-api.ts) — mocked here so CI doesn't depend on network access to a
// real environment and stays deterministic regardless of what's actually
// priced right now.
async function mockPlansApi(page: Page) {
  await page.route('**/signup/plans', (route) =>
    route.fulfill({
      contentType: 'application/json',
      body: JSON.stringify([
        {
          tier: 'starter',
          label: 'Starter',
          priceCents: 9900,
          seatLimit: 5,
          features: ['Required-step checklists', 'Intake, cases and e-signatures'],
        },
        {
          tier: 'growth',
          label: 'Growth',
          priceCents: 24900,
          seatLimit: 15,
          popular: true,
          features: ['Everything in Starter', 'Multi-location', 'Analytics and benchmarks', 'Tribute videos'],
        },
      ]),
    }),
  );
}

test('homepage loads and nav moves between the two real pages', async ({ page }) => {
  await mockPlansApi(page);
  await page.goto('/');
  await expect(
    page.getByRole('heading', { level: 1, name: 'Never miss a step in a service again.' }),
  ).toBeVisible();

  const nav = page.getByRole('banner').getByRole('navigation', { name: 'Main' });
  await nav.getByRole('link', { name: 'Features' }).click();
  await expect(page).toHaveURL(/\/features/);
  await expect(page.getByRole('heading', { level: 1, name: 'What DoveWatch does' })).toBeVisible();
  await expect(nav.getByRole('link', { name: 'Features' })).toHaveAttribute('aria-current', 'page');
  // The phone menu button is only for narrow screens.
  await expect(page.getByRole('button', { name: 'Menu' })).toBeHidden();

  await nav.getByRole('link', { name: 'Why DoveWatch' }).click();
  await expect(page).toHaveURL(/\/why-dovewatch$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Why DoveWatch' })).toBeVisible();
  await expect(nav.getByRole('link', { name: 'Why DoveWatch' })).toHaveAttribute(
    'aria-current',
    'page',
  );

  await nav.getByRole('link', { name: 'Pricing' }).click();
  await expect(page).toHaveURL(/\/pricing/);
  await expect(page.getByRole('heading', { name: /Choose a plan/i })).toBeVisible();
  await expect(nav.getByRole('link', { name: 'Pricing' })).toHaveAttribute('aria-current', 'page');

  await nav.getByRole('link', { name: 'Contact' }).click();
  await expect(page).toHaveURL(/\/contact/);
  await expect(page.getByRole('heading', { name: /Contact sales/i })).toBeVisible();
  await expect(nav.getByRole('link', { name: 'Contact' })).toHaveAttribute('aria-current', 'page');
  await expect(page.getByRole('button', { name: 'Send to sales' })).toBeVisible();
});

test.describe('on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('the menu opens and reaches the Why DoveWatch page', async ({ page }) => {
    await page.goto('/');
    const banner = page.getByRole('banner');
    await expect(banner.getByRole('navigation', { name: 'Main' })).toBeHidden();

    await banner.getByRole('button', { name: 'Menu' }).click();
    const mobileNav = banner.getByRole('navigation', { name: 'Mobile' });
    await mobileNav.getByRole('link', { name: 'Why DoveWatch' }).click();

    await expect(page).toHaveURL(/\/why-dovewatch$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Why DoveWatch' })).toBeVisible();
    await expect(mobileNav).toHaveCount(0);
  });
});

test('home shows the price transparency section and sample price list', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByRole('heading', { name: 'Your prices, in the open' })).toBeVisible();
  const sample = page.getByRole('group', { name: 'Sample price list' });
  await expect(sample).toBeVisible();
  await expect(sample.getByText('Non-declinable')).toBeVisible();
  await expect(sample.getByRole('heading', { name: 'Cash Advance Items' })).toBeVisible();
});

test('Sign In is the only header CTA, and every hero CTA points somewhere real', async ({
  page,
}) => {
  await page.goto('/');

  await expect(page.getByRole('link', { name: 'Sign In' })).toHaveAttribute('href', appLinks.login);
  await expect(page.getByRole('link', { name: 'Get Started' })).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'See Pricing' })).toHaveAttribute('href', '/pricing');
  await expect(page.getByRole('link', { name: 'Talk to Sales' })).toHaveAttribute(
    'href',
    '/contact',
  );
});

test('pricing plan cards link to signup with the right plan', async ({ page }) => {
  await mockPlansApi(page);
  await page.goto('/pricing');

  await expect(page.getByRole('link', { name: 'Select Starter' })).toHaveAttribute(
    'href',
    appLinks.planSignup('starter'),
  );
  await expect(page.getByRole('link', { name: 'Select Growth' })).toHaveAttribute(
    'href',
    appLinks.planSignup('growth'),
  );
  await expect(page.getByText('Most popular')).toBeVisible();
  await expect(page.getByText('Tribute videos', { exact: true })).toBeVisible();
  await expect(page.getByText('Required-step checklists', { exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Contact Sales' })).toHaveAttribute(
    'href',
    '/contact',
  );
  await expect(page.getByRole('link', { name: 'Sign In' }).last()).toHaveAttribute(
    'href',
    appLinks.login,
  );
});

test('contact form submits to the backend and shows a success state', async ({ page }) => {
  await page.route('**/contact-sales', (route) => route.fulfill({ status: 201, body: '{}' }));
  await page.goto('/contact');

  await page.getByLabel('Your name').fill('Jane Doe');
  await page.getByLabel('Work email').fill('jane@example.com');
  await page.getByLabel('Funeral home name').fill('Doe Family Funeral Home');
  await page.getByLabel('Number of locations').fill('5');
  await page.getByLabel(/What do you use today/).selectOption('osiris');
  await page.getByLabel(/one thing you'd fix/).fill('Reports take forever');
  const request = page.waitForRequest('**/contact-sales');
  await page.getByRole('button', { name: 'Send to sales' }).click();
  expect((await request).postDataJSON()).toMatchObject({
    previousSoftware: 'osiris',
    painPoint: 'Reports take forever',
  });

  await expect(page.getByText('Request received')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Back to pricing' })).toHaveAttribute(
    'href',
    '/pricing',
  );
});

test('footer links reach the terms of service and privacy policy', async ({ page }) => {
  await mockPlansApi(page);
  await page.goto('/');
  // The cookie banner is fixed over the footer until a visitor answers it.
  await page.getByRole('button', { name: 'Decline' }).click();

  const footer = page.getByRole('contentinfo');
  await footer.getByRole('link', { name: 'Terms' }).click();
  await expect(page).toHaveURL(/\/terms$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Terms of Service' })).toBeVisible();

  await page
    .getByRole('navigation', { name: 'On this page' })
    .getByRole('link', { name: /Your data/ })
    .click();
  await expect(page).toHaveURL(/\/terms#data$/);
  await expect(page.getByRole('heading', { level: 2, name: /Your data/ })).toBeInViewport();

  await page.getByRole('contentinfo').getByRole('link', { name: 'Privacy' }).click();
  await expect(page).toHaveURL(/\/privacy$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Privacy Policy' })).toBeVisible();
});

test('footer link reaches the security and trust page', async ({ page }) => {
  await mockPlansApi(page);
  await page.goto('/');
  await page.getByRole('button', { name: 'Decline' }).click();

  await page.getByRole('contentinfo').getByRole('link', { name: 'Security' }).click();
  await expect(page).toHaveURL(/\/security$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Security & Trust' })).toBeVisible();
});
