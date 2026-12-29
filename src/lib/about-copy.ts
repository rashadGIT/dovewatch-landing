import { CLOSING_CARVE_OUT } from './records-copy';

// About page text (Law 20). It lives here, not in src/app/about/page.tsx,
// because Next only allows its own named exports from page files, and the
// tests and the copy guard import it.
//
// Every line on the About page is a statement of fact and must be true in production today.
// The research behind the story was commissioned (docs/01-README.md §2): four
// of seventeen homes kept a checklist outside their system, two more
// triple-checked. Change the story only through the claim log in
// docs/legal/law20-independence-substantiation.md. No competitor names.
export const STORY =
  'In 2026 we commissioned seventeen interviews with independent funeral homes in Texas, Arizona, Idaho and New Mexico. Four of them kept their own checklist outside their system, just so nothing would fall through the cracks, and two more triple-checked everything. DoveWatch is built so the checklist in your system does that job.';

export const DECISIONS = 'Decisions about DoveWatch are made by its founder, based on what funeral homes tell us.';

export const EXPORT_LINE = `Any funeral director on your account can download all your records, with their documents, in one file from Settings. When your plan ends, the account stays view-only for 30 days. Your records are kept until you ask us to delete them ${CLOSING_CARVE_OUT}, and deletion then follows our Terms.`;
