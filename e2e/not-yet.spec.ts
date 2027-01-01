import { test, expect } from './fixtures';

// Law 26: the "not yet" section and sample family view on Home and Features.
const HEADING = "When the answer is 'not yet', DoveWatch says it for you.";
const SHOTS = process.env.SHOTS_DIR;

for (const [name, route] of [
  ['home', '/'],
  ['features', '/features'],
]) {
  for (const width of [360, 1280]) {
    test(`${name} shows the "not yet" section at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(route);

      const region = page.getByRole('region', { name: HEADING });
      await expect(region.getByRole('listitem')).toHaveCount(3);
      const mock = region.getByRole('group', { name: 'Sample family view' });
      await expect(mock).toContainText('Thursday, January 7, at 3:40 PM.');

      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);

      if (SHOTS) {
        // The cookie banner, if shown, would cover part of the picture.
        const decline = page.getByRole('button', { name: 'Decline' });
        if (await decline.isVisible()) await decline.click();
        await region.screenshot({ path: `${SHOTS}/landing-${name}-${width}.png` });
      }
    });
  }
}
