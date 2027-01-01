/**
 * RELEASE GUARD: fails until all 14 tour screenshots are in public/tour/.
 * It is expected to fail on a branch without the images; a PR must not ship
 * placeholders. (The player still falls back to a labelled frame at runtime.)
 */
import { existsSync } from 'fs';
import { join } from 'path';

describe('tour screenshots are present (fails until the images land)', () => {
  const files = [1, 2, 3, 4, 5, 6, 7].flatMap((n) =>
    ['desktop', 'mobile'].map((v) => `step-${n}-${v}.webp`),
  );
  it.each(files)('public/tour/%s exists', (file) => {
    expect(existsSync(join(process.cwd(), 'public', 'tour', file))).toBe(true);
  });
});
