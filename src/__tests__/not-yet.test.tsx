import { render, screen, within } from '@testing-library/react';
import HomePage from '@/app/page';
import FeaturesPage from '@/app/features/page';
import { resetPlansCache } from '@/lib/plans-api';
import { resetFoundingOfferCache } from '@/lib/founding-offer-api';

const HEADING = "When the answer is 'not yet', DoveWatch says it for you.";

// Law 26 pinned words. Written out here so an edit to the component fails.
const LINES = [
  "Too soon for cremation? It shows the exact time it's ready.",
  'Missing a signature? It says which one.',
  "A case that isn't done can't be closed.",
];
const FAMILY_SENTENCE =
  'We wait a full 48 hours after a death before any cremation, and our system checks it for us. The earliest we can go ahead is Thursday, January 7, at 3:40 PM.';

const BANNED = [
  /texas/i,
  /state rules/i,
  /complian/i,
  /software/i,
  /platform/i,
  /automat/i,
  /\bAI\b/,
  /\blaws?\b/i,
  /\brequired\b/i,
  /\bnever\b/i,
  // Payment reminders aren't on the landing site until they're live.
  /remind|payment|\bpay\b|balance/i,
];

describe.each([
  ['Home', HomePage],
  ['Features', FeaturesPage],
])('the "not yet" section on %s (Law 26)', (_name, Page) => {
  beforeEach(() => {
    resetPlansCache();
    resetFoundingOfferCache();
    global.fetch = jest.fn().mockResolvedValue({ ok: true, json: async () => [] } as Response);
  });

  function section() {
    render(<Page />);
    return screen.getByRole('region', { name: HEADING });
  }

  it('has the heading and exactly the three pinned lines', () => {
    const region = section();

    expect(within(region).getByRole('heading', { level: 2, name: HEADING })).toBeInTheDocument();
    expect(within(region).getAllByRole('listitem').map((li) => li.textContent)).toEqual(LINES);
  });

  it('shows a labelled sample of the family view with no controls', () => {
    const mock = within(section()).getByRole('group', { name: 'Sample family view' });

    expect(mock).toHaveTextContent('Sample Family Funeral Home');
    expect(within(mock).getByText(FAMILY_SENTENCE)).toBeInTheDocument();
    expect(within(mock).queryByRole('button')).not.toBeInTheDocument();
    expect(within(mock).queryByRole('link')).not.toBeInTheDocument();
  });

  it('uses none of the banned words', () => {
    const text = section().textContent ?? '';

    for (const pattern of BANNED) expect(text).not.toMatch(pattern);
  });
});
