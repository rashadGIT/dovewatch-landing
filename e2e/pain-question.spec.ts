import type { Page } from '@playwright/test';
import { test, expect } from './fixtures';

const SHOT_DIR = process.env.LAW33_SHOT_DIR;
async function declineCookies(page: Page) {
  // The banner mounts after hydration, so wait for it before declining.
  const decline = page.getByRole('button', { name: 'Decline' });
  await decline.waitFor({ state: 'visible', timeout: 5000 }).catch(() => undefined);
  if (await decline.isVisible()) await decline.click();
  await expect(decline).toBeHidden();
}

const VIEWPORTS = [
  { name: 'desktop', size: { width: 1280, height: 900 } },
  { name: 'mobile-360', size: { width: 360, height: 740 } },
];

for (const vp of VIEWPORTS) {
  test.describe(`pain question (${vp.name})`, () => {
    test.use({ viewport: vp.size });

    test('ticks up to two, blocks a third, and posts painAreas in order', async ({ page }) => {
      await page.route('**/contact-sales', (route) => route.fulfill({ status: 201, body: '{}' }));
      await page.goto('/contact');
      await declineCookies(page);

      const group = page.getByRole('group', {
        name: "What's the hardest part of running your funeral home right now?",
      });
      await expect(group).toBeVisible();
      await expect(page.getByText('Optional. Pick up to 2.')).toBeVisible();

      await page.getByLabel('Your name').fill('Jane Doe');
      await page.getByLabel('Work email').fill('jane@example.com');
      await page.getByLabel('Funeral home name').fill('Doe Family Funeral Home');
      await page.getByLabel('Number of locations').fill('3');

      await group.getByLabel('Night and weekend calls').check();
      await group.getByLabel('Something else').check();
      await expect(page.getByText('Tell us about it in the message box below.')).toBeVisible();

      const third = group.getByLabel('Paperwork and death certificates');
      await expect(third).toHaveAttribute('aria-disabled', 'true');
      await third.click({ force: true });
      await expect(third).not.toBeChecked();
      await expect(page.getByRole('status')).toHaveText(
        "You've picked 2. Untick one to change.",
      );
      await third.focus();
      await page.keyboard.press('Space');
      await expect(third).not.toBeChecked();

      await group.scrollIntoViewIfNeeded();
      if (SHOT_DIR) await page.screenshot({ path: `${SHOT_DIR}/contact-${vp.name}.png` });

      const request = page.waitForRequest('**/contact-sales');
      await page.getByRole('button', { name: 'Send to sales' }).click();
      expect((await request).postDataJSON().painAreas).toEqual(['after_hours', 'other']);
      await expect(page.getByText('Request received')).toBeVisible();
    });

    test('shows the choices in walkthrough mode and omits painAreas when none picked', async ({
      page,
    }) => {
      await page.route('**/contact-sales', (route) => route.fulfill({ status: 201, body: '{}' }));
      await page.goto('/contact?topic=walkthrough');
      await declineCookies(page);
      await expect(page.getByRole('group', { name: /hardest part/ })).toBeVisible();
      if (SHOT_DIR) await page.screenshot({ path: `${SHOT_DIR}/walkthrough-${vp.name}.png`, fullPage: true });

      await page.getByLabel('Your name').fill('Jane Doe');
      await page.getByLabel('Work email').fill('jane@example.com');
      await page.getByLabel('Funeral home name').fill('Doe Family Funeral Home');
      const request = page.waitForRequest('**/contact-sales');
      await page.getByRole('button', { name: 'Request my walkthrough' }).click();
      expect((await request).postDataJSON()).not.toHaveProperty('painAreas');
    });
  });
}
