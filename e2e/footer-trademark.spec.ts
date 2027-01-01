import { test, expect } from './fixtures';

// ADR-12: the site shows "DoveWatch™" exactly once, in the footer, and never ®.
// The "DoveWatch is a trademark of …" line stays hidden until TRADEMARK_OWNER
// in src/lib/seo.ts names the legal entity.
test('footer shows DoveWatch™ once and no registered mark', async ({ page }, testInfo) => {
  await page.goto('/');
  // The cookie banner is fixed over the footer until a visitor answers it.
  await page.getByRole('button', { name: 'Decline' }).click();

  const footer = page.getByRole('contentinfo');
  await expect(footer.getByText('DoveWatch™')).toHaveCount(1);
  await expect(footer.getByText('DoveWatch™')).toBeVisible();
  await expect(page.getByText('DoveWatch™')).toHaveCount(1);
  expect(await page.locator('body').textContent()).not.toContain('®');

  await footer.scrollIntoViewIfNeeded();
  await footer.screenshot({ path: testInfo.outputPath('landing-footer-tm.png') });
});
