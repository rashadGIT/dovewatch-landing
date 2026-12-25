// About page text (Law 20). It lives here, not in src/app/about/page.tsx,
// because Next only allows its own named exports from page files, and the
// tests and the copy guard import it.
//
// Every line on the About page is a statement of fact and must be true in production today.
// The research behind the story was commissioned (docs/01-README.md §2): four
// of seventeen homes kept a checklist outside their system, two more
// triple-checked. Change the story only through the claim log in
// docs/legal/law20-independence-substantiation.md. No competitor names.
import { CANCEL_WINDOW_DAYS, LATE_NOTICE_DAYS, NOTICE_DAYS } from '@/lib/ownership';

export const STORY =
  'In 2026 we commissioned seventeen interviews with independent funeral homes in Texas, Arizona, Idaho and New Mexico. Four of them kept their own checklist outside their system, just so nothing would fall through the cracks, and two more triple-checked everything. DoveWatch is built so the checklist in your system does that job.';

export const DECISIONS = 'Decisions about DoveWatch are made by its founder, based on what funeral homes tell us.';

export const EXPORT_LINE =
  'Any funeral director on your account can download every case and its documents from Settings at any time, including for 30 days after a cancellation, while the account is read-only.';

// The change-of-ownership summary (Law 20 PR B). Built from the same numbers as
// the Terms section, and it defers to the Terms, which control.

// Shown as a short checklist so the three numbers are easy to find.
export const OWNERSHIP_CHANGE_POINTS: ReadonlyArray<{ lead: string; rest: string }> = [
  {
    lead: `Written notice at least ${NOTICE_DAYS} days before`,
    rest: ` it takes effect, to the account owner of every active account (or within ${LATE_NOTICE_DAYS} days if it's out of our control, such as death, incapacity or a court order).`,
  },
  { lead: 'Download your cases and documents', rest: ' from Settings.' },
  {
    lead: `Cancel within ${CANCEL_WINDOW_DAYS} days`,
    rest: ' after the change (or any time after our notice) and get back prepaid subscription fees for the unused part of the period.',
  },
];

// The whole checklist as one string, for the tests and the copy guard.
export const OWNERSHIP_CHANGE_SUMMARY = `If DoveWatch's ownership changes: ${OWNERSHIP_CHANGE_POINTS.map((p) => p.lead + p.rest).join(' ')}`;

export const TERMS_CONTROL = 'This is a summary. The full promise is in our Terms, and the Terms control.';
