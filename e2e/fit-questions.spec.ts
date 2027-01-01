import type { Page } from '@playwright/test';
import { test, expect } from './fixtures';

const SHOT_DIR = process.env.LAW10_SHOT_DIR;
async function declineCookies(page: Page) {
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
  test.describe(`fit questions (${vp.name})`, () => {
    test.use({ viewport: vp.size });

    test('reveals who-decides for a non-owner and posts both answers', async ({ page }) => {
      await page.route('**/contact-sales', (route) => route.fulfill({ status: 201, body: '{}' }));
      await page.goto('/contact');
      await declineCookies(page);

      const select = page.getByLabel("What's your role? (optional)");
      await expect(select).toBeVisible();
      if (SHOT_DIR) {
        await select.scrollIntoViewIfNeeded();
        await page.screenshot({ path: `${SHOT_DIR}/role-${vp.name}.png` });
      }
      await expect(page.getByRole('group', { name: /final call/ })).toHaveCount(0);

      await select.selectOption('office_staff');
      const group = page.getByRole('group', { name: 'Who makes the final call? (optional)' });
      await expect(group).toBeVisible();
      await group.getByLabel("I'm researching for the owner").check();
      const clear = page.getByRole('button', { name: 'Clear who makes the final call' });
      const box = await clear.boundingBox();
      expect(box?.height).toBeGreaterThanOrEqual(44);
      if (SHOT_DIR) {
        await group.scrollIntoViewIfNeeded();
        await page.screenshot({ path: `${SHOT_DIR}/decides-${vp.name}.png` });
      }

      // Clear unmounts itself and hands focus to the first radio, unchecked.
      await clear.click();
      await expect(group.getByLabel('I do')).toBeFocused();
      await expect(group.getByLabel("I'm researching for the owner")).not.toBeChecked();
      await expect(clear).toHaveCount(0);
      await group.getByLabel("I'm researching for the owner").check();

      await page.getByLabel('Your name').fill('Jane Doe');
      await page.getByLabel('Work email').fill('jane@example.com');
      await page.getByLabel('Funeral home name').fill('Doe Family Funeral Home');
      await page.getByLabel('Number of locations').fill('3');
      const request = page.waitForRequest('**/contact-sales');
      await page.getByRole('button', { name: 'Send to sales' }).click();
      const posted = (await request).postDataJSON();
      expect(posted.contactRole).toBe('office_staff');
      expect(posted.decisionPath).toBe('researching');
    });

    test('Owner hides and clears who-decides; walkthrough mode shows the role too', async ({
      page,
    }) => {
      await page.route('**/contact-sales', (route) => route.fulfill({ status: 201, body: '{}' }));
      await page.goto('/contact?topic=walkthrough');
      await declineCookies(page);
      const select = page.getByLabel("What's your role? (optional)");
      await expect(select).toBeVisible();
      await expect(page.getByRole('group', { name: /hardest part/ })).toBeVisible();

      await select.selectOption('other');
      await page.getByLabel('I do').check();
      await select.selectOption('owner');
      await expect(page.getByRole('group', { name: /final call/ })).toHaveCount(0);

      await page.getByLabel('Your name').fill('Jane Doe');
      await page.getByLabel('Work email').fill('jane@example.com');
      await page.getByLabel('Funeral home name').fill('Doe Family Funeral Home');
      const request = page.waitForRequest('**/contact-sales');
      await page.getByRole('button', { name: 'Request my walkthrough' }).click();
      const posted = (await request).postDataJSON();
      expect(posted.contactRole).toBe('owner');
      expect(posted).not.toHaveProperty('decisionPath');
    });
  });
}

test('reduced motion turns the who-decides reveal off', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/contact');
  await declineCookies(page);
  await page.getByLabel("What's your role? (optional)").selectOption('family_member');
  const group = page.getByRole('group', { name: 'Who makes the final call? (optional)' });
  await expect(group).toBeVisible();
  expect(await group.evaluate((el) => getComputedStyle(el).animationName)).toBe('none');

  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.getByLabel("What's your role? (optional)").selectOption('');
  await page.getByLabel("What's your role? (optional)").selectOption('family_member');
  expect(await group.evaluate((el) => getComputedStyle(el).animationName)).toBe('reveal');
});
