// "Your records stay yours" copy (Law 11). Every line must match how the app
// works in production: one download of every record from Settings, no fee,
// 30 read-only days after the plan ends, then the account locks but the
// records are kept until the home asks us to delete them, or until DoveWatch
// closes (Law 29; the promise itself is on /your-data). The copy guard
// (ownership-copy-guard.test.ts) checks every string in this file.

// The one exception to "kept until you ask". WithYourDataLink turns "Your data"
// into the link to /your-data.
export const SEE_YOUR_DATA = '(see Your data)';
export const CLOSING_CARVE_OUT = `or until DoveWatch closes ${SEE_YOUR_DATA}`;

// The line beside every "Start free trial" button.
export const TRIAL_RECORDS_LINE = 'Your records stay yours. Download them from Settings.';

export const PRICING_RECORDS_HEADING = 'Your records stay yours';

export const PRICING_RECORDS_LINES = [
  'Download your case files and documents in one file whenever you need them. No fee.',
  'Monthly or yearly billing. Cancel any time in Settings.',
  `After your plan ends: 30 days view-only, then your records are kept until you ask us to delete them ${CLOSING_CARVE_OUT}. Deletion follows our Terms.`,
] as const;
