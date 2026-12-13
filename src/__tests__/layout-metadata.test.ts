import { metadata } from '@/app/layout';
import { metadata as homeMetadata } from '@/app/page';

describe('site metadata', () => {
  it('has no compliance overclaim in the descriptions', () => {
    for (const description of [metadata.description, metadata.openGraph?.description, homeMetadata.description]) {
      expect(description).toMatch(/General Price List built around the FTC Funeral Rule/);
      expect(description).not.toMatch(/complian/i);
    }
  });
});
