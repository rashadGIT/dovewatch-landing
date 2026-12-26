// "Your records stay yours" copy (Law 11). Every line must match how the app
// works in production: one download of every record from Settings, no fee,
// 30 read-only days after the plan ends, then the account locks but the
// records are kept until the home asks us to delete them. Don't promise
// anything about a shutdown here; that copy belongs to Law 29. The copy guard
// (ownership-copy-guard.test.ts) checks every string in this file.

// The line beside every "Start free trial" button.
export const TRIAL_RECORDS_LINE = 'Your records stay yours. Download them from Settings.';

export const PRICING_RECORDS_HEADING = 'Your records stay yours';

export const PRICING_RECORDS_LINES = [
  'Download your case files and documents in one file whenever you need them. No fee.',
  'Monthly or yearly billing. Cancel any time in Settings.',
  'After your plan ends: 30 days read-only, then your records are kept until you ask us to delete them (deletion follows our Terms).',
] as const;
