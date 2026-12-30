// Made-up quotes for tests only. They must also pass the copy guard.
import type { DisclosureCode, PublicQuote } from '@/lib/testimonials-api';

export function directorQuote(
  text = 'The checklist keeps our whole team on the same page.',
  disclosures: DisclosureCode[] = [],
): PublicQuote {
  return {
    text,
    credit: {
      kind: 'director',
      attribution: 'full',
      name: 'Jane Smith',
      title: 'Owner',
      home: 'Smith Funeral Home',
      city: 'Dayton',
      state: 'OH',
    },
    disclosures,
  };
}

export const familyQuote: PublicQuote = {
  text: 'Filling in the forms from home gave us room to breathe.',
  credit: { kind: 'family', nameOrInitial: 'Maria', relationship: 'daughter', state: 'Georgia', feature: 'portal' },
  disclosures: [],
};

export const quotes = (n: number): PublicQuote[] =>
  Array.from({ length: n }, (_, i) => directorQuote(`Sample quote number ${i + 1} about our day.`));
