import { test, expect } from './fixtures';
import { appLinks } from '../src/lib/app-links';

test('homepage loads and nav moves between the two real pages', async ({ page }) => {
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

test('the hero asks for the trial, states the card, and shows the live price', async ({ page }) => {
  await page.goto('/');

  const hero = page.locator('[data-placement="hero"]');
  await expect(hero.getByRole('link', { name: 'Start your free trial' })).toHaveAttribute(
    'href',
    appLinks.trial,
  );
  await expect(hero.getByRole('link', { name: 'Start your free trial' })).not.toHaveAttribute(
    'target',
    /.*/,
  );
  await expect(hero.getByRole('link', { name: 'Get a 15-minute walkthrough' })).toHaveAttribute(
    'href',
    '/contact?topic=walkthrough',
  );
  await expect(hero.getByRole('link', { name: '$99 a month' })).toHaveAttribute('href', '/pricing');
  await expect(hero.getByText('14 days free', { exact: false })).toBeVisible();
  await expect(
    hero.getByText('We ask for a card to start. Cancel within the 14 days and you pay nothing.'),
  ).toBeVisible();
  await expect(hero.getByRole('link', { name: 'or take the 2-minute tour' })).toHaveAttribute(
    'href',
    '/tour',
  );
  await expect(
    page.locator('[data-placement="home_end"]').getByRole('link', { name: 'Start your free trial' }),
  ).toHaveAttribute('href', appLinks.trial);
  await expect(page.getByRole('link', { name: 'Get Started' })).toHaveCount(0);
});

test('the header has an outline Sign In everywhere and a trial button on a wide screen', async ({
  page,
}) => {
  await page.goto('/');
  const banner = page.getByRole('banner');

  await expect(banner.getByRole('link', { name: /^Sign In/ })).toHaveAttribute('href', appLinks.login);
  await expect(banner.getByRole('link', { name: 'Start free trial' })).toBeVisible();
  await expect(banner.getByRole('link', { name: 'Start free trial' })).toHaveAttribute(
    'href',
    appLinks.trial,
  );
});

test('below 1024px the header hides its trial button and the menu offers one', async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 900 });
  await page.goto('/');
  const banner = page.getByRole('banner');
  await expect(banner.getByRole('link', { name: /^Sign In/ })).toBeVisible();
  await expect(banner.getByRole('link', { name: 'Start free trial' })).toBeHidden();

  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole('button', { name: 'Menu' }).click();
  const mobileTrial = page.getByRole('navigation', { name: 'Mobile' }).getByRole('link', {
    name: 'Start your free trial',
  });
  await expect(mobileTrial).toBeVisible();
  await expect(mobileTrial).toHaveAttribute('href', appLinks.trial);
});

for (const width of [390, 640, 768, 1024]) {
  test(`home, pricing, tour, why and switching have no horizontal overflow at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const route of ['/', '/pricing', '/tour', '/why-dovewatch', '/switching']) {
      await page.goto(route);
      await expect(page.getByRole('banner')).toBeVisible();
      await page.waitForLoadState('networkidle');
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow, `${route} at ${width}px`).toBeLessThanOrEqual(0);
    }
  });
}

test('the trial buttons keep a 44px target', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  for (const name of ['Start your free trial', 'Get a 15-minute walkthrough']) {
    const box = await page.locator('[data-placement="hero"]').getByRole('link', { name }).boundingBox();
    expect(box!.height).toBeGreaterThanOrEqual(44);
  }
});

test('pricing plan cards start the trial with the right plan', async ({ page }) => {
  await page.goto('/pricing');

  await expect(
    page.getByText(
      "Starter and Growth both start with a 14-day free trial. We'll ask for a card to start; you won't be charged until the trial ends.",
    ),
  ).toBeVisible();
  const starter = page.getByRole('link', { name: 'Start free trial on Starter' });
  await expect(starter).toHaveAttribute('href', appLinks.planSignup('starter'));
  await expect(starter).not.toHaveAttribute('target', /.*/);
  await expect(page.getByRole('link', { name: 'Start free trial on Growth' })).toHaveAttribute(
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
  await expect(page.getByRole('link', { name: /^Sign In/ }).last()).toHaveAttribute(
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
  await page.goto('/');
  await page.getByRole('button', { name: 'Decline' }).click();

  await page.getByRole('contentinfo').getByRole('link', { name: 'Security' }).click();
  await expect(page).toHaveURL(/\/security$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Security & Trust' })).toBeVisible();
});
