import { metadata } from '@/app/layout';
import { metadata as homeMetadata } from '@/app/page';

describe('site metadata', () => {
  const descriptions = [
    metadata.description,
    metadata.openGraph?.description,
    homeMetadata.description,
  ];

  it('leads with never missing a step, not a feature list', () => {
    for (const description of descriptions) {
      expect(description).toMatch(/^Never miss a step in a service again\./);
      expect(description).not.toMatch(/grief follow-up/i);
    }
  });

  it('has no compliance overclaim in the descriptions', () => {
    for (const description of descriptions) {
      expect(description).not.toMatch(/complian/i);
    }
  });

  it('uses the new site title, not the old "operations software" one', () => {
    const expected = 'DoveWatch — Never miss a step in a service again';
    expect(metadata.title).toMatchObject({ default: expected, template: '%s — DoveWatch' });
    expect(metadata.openGraph?.title).toBe(expected);
  });
});
