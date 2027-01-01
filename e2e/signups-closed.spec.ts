import { test, expect } from './fixtures';

// Law 29. The flag is baked in at build time, so this needs its own server:
//   NEXT_PUBLIC_SIGNUPS_CLOSED=true npx playwright test signups-closed
test.skip(process.env.NEXT_PUBLIC_SIGNUPS_CLOSED !== 'true', 'signups are open in this run');

const SHOTS = process.env.SCREENSHOT_DIR;
const SIZES = [
  { name: 'phone', width: 360, height: 800 },
  { name: 'desktop', width: 1280, height: 900 },
];

for (const size of SIZES) {
  test.describe(`signups closed at ${size.width}px`, () => {
    test.beforeEach(async ({ page }) => {
      await page.setViewportSize(size);
      await page.goto('/');
      await page.getByRole('button', { name: 'Decline' }).click();
    });

    for (const route of ['/', '/features', '/why-dovewatch', '/about', '/pricing', '/switching', '/contact', '/contact?topic=switching', '/tour']) {
      test(`${route} asks nobody to sign up`, async ({ page }) => {
        await page.goto(route);
        await page.waitForLoadState('networkidle');

        const banner = page.getByRole('banner');
        await expect(banner.getByRole('link', { name: /sign in/i })).toHaveCount(1);
        await expect(page.getByRole('link', { name: /free trial/i })).toHaveCount(0);

        await expect(page.locator('a[href="/switching"]')).toHaveCount(0);

        if (route.startsWith('/contact')) {
          await expect(page.locator('form')).toHaveCount(0);
          const mail = page.getByRole('link', { name: 'support@dovewatch.com' });
          await expect(mail).toHaveAttribute('href', 'mailto:support@dovewatch.com');
          expect((await mail.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        } else {
          if (route === '/tour') {
            await page.getByRole('button', { name: /^Go to step 7:/ }).click();
            await page.getByRole('button', { name: 'Finish' }).click();
          }
          const link = page.getByTestId('signups-closed').first().getByRole('link', { name: 'Sign in' });
          await expect(link).toBeVisible();
          expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        }

        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        );
        expect(overflow).toBeLessThanOrEqual(0);
        if (SHOTS) {
          const slug = route === '/' ? 'home' : route.slice(1).replace(/\?topic=/, '-');
          await page.screenshot({ path: `${SHOTS}/closed-${slug}-${size.name}.png`, fullPage: true });
        }
      });
    }

    test('the phone menu has no trial button', async ({ page }) => {
      test.skip(size.width >= 768, 'no menu button on a wide screen');
      await page.getByRole('button', { name: 'Menu' }).click();
      await expect(page.getByRole('navigation', { name: 'Mobile' })).toBeVisible();
      await expect(page.getByRole('link', { name: /free trial/i })).toHaveCount(0);
    });
  });
}
