// Every string Law 39 added: the /switching page, the links to it and the
// contact form's "switching" topic. No other product is named and nothing is
// compared. The copy guard (ownership-copy-guard.test.ts) walks every string
// here. The move itself is a team promise, so each line must match the team
// runbook ("Included move").

export const SWITCHING_PATH = '/switching';
export const SWITCHING_CONTACT_PATH = '/contact?topic=switching';

export const SWITCHING_TITLE = 'Switching to DoveWatch';
export const SWITCHING_DESCRIPTION =
  "How moving your funeral home's records to DoveWatch works: what comes over, what you check, and how you choose your switch-over day.";
export const SWITCHING_LEAD =
  "Send us your records and we'll bring them in for you. Nothing in your current system is changed or deleted. You check everything before you rely on it, and you choose the day you switch.";

// Every limit of "included" sits in the same card as the claim (16 CFR 251.1).
export const SWITCHING_INCLUDED = {
  heading: 'Included with every plan, and during your trial',
  offer: [
    'One full move of your records, done by our team.',
    'One catch-up of new cases added in your old system before your switch-over day.',
    'No setup fee.',
  ],
  limits: [
    "We bring over your past and open cases, family contacts, price list items and vendors, from files we can read. If we can't read yours, we'll tell you and nothing comes in.",
    "We don't bring over payments and balances, attached files and photos, pre-need contracts, or past versions of your price list.",
    'Your trial asks for a card to start. Cancel within the trial and you pay nothing.',
  ],
  link: 'See what comes over',
};

export const SWITCHING_WHAT_MOVES = {
  heading: 'What comes over',
  comes: {
    title: 'Comes over',
    items: [
      'Past and open cases (names, dates, informant, service and disposition)',
      'Family contacts (next of kin, purchaser, executor)',
      'Price list items',
      'Vendors',
    ],
  },
  note: {
    title: 'Comes over, with a note',
    items: [
      'Directors on cases: you assign them after we bring the cases in.',
      'Price list: we bring in the items; you review and publish your price list yourself.',
      'An older Excel file (.xls): send it to us as it is.',
      'Backup files: our team reads them and brings in what comes over.',
    ],
  },
  stays: {
    title: 'Stays with your old records',
    intro: 'Keep your old records, or a downloaded copy, for these.',
    items: [
      'Payments and balances: you enter what each family still owes.',
      'Attached files and photos',
      'Pre-need contracts: talk to us before you switch.',
      'Past versions of your price list',
    ],
  },
};

export const SWITCHING_STEPS = {
  heading: 'How the move works',
  ask: {
    title: 'Ask your current provider for a copy of your records.',
    body: 'Ask for a spreadsheet (CSV or Excel). A backup file works too.',
    linkBefore: 'Use the ',
    link: 'request below',
    linkAfter: '.',
  },
  send: {
    title: 'Send it to us.',
    signedUp:
      'Already signed up? Go to Settings → Import records and choose "Want us to do it? Send us your file".',
    before: 'Not signed up yet? ',
    link: 'Send us a message',
    after:
      " and we'll help you get set up so you can send it securely. Please don't email the file itself.",
  },
  rest: [
    {
      title: 'We bring in 15 cases first, and you check them.',
      body: 'Nothing else comes in until you say they look right. Once a case is in DoveWatch, make any changes to it in DoveWatch.',
    },
    {
      title: 'We bring in the rest.',
      body: "If something looks wrong, tell us within 7 days of those cases coming in and we'll take them back out. Anything your staff has already worked on stays as it is, and once you publish your price list, the price items we brought in stay too.",
    },
    {
      title: 'You pick your switch-over day.',
      body: "From that day, start new cases in DoveWatch. Once, on or just before that day, we'll bring over the new cases added in your old system since the first move.",
    },
  ],
};

export const SWITCHING_REQUEST = {
  heading: 'A request to send your current provider',
  paragraphs: [
    'Hello, please send us a full copy of our records for our files: all cases (open and closed, every year), family contacts, our price list and our vendor list, as a spreadsheet (CSV or Excel). A backup file works too. Please also send copies of our signed contracts and statements of goods and services selected, as files.',
    'Please also tell us our notice period, how long we keep access to our account if our plan changes, and any fee for this copy.',
    'Thank you.\n[Funeral home name]\n[Your name]\n[Phone]',
  ],
  hint: 'Fill in the parts in [brackets] before you send it.',
  copy: 'Copy request',
  copied: 'Copied',
  copyFailed:
    'The request is selected. Press Ctrl+C to copy it (Cmd+C on a Mac). On a phone, press and hold the text.',
  email: 'Email it to yourself',
  emailNote: 'Opens your email app.',
  emailSubject: 'Request for a copy of our records',
};

export const SWITCHING_WHILE = {
  heading: 'While you switch',
  lines: [
    'If your contract allows it, keep your old system open while you check everything.',
    "DoveWatch doesn't change how you file death certificates or other state records.",
    "The file you send us for your move, whether you upload it in DoveWatch or share it by link, stays private, and we delete our copy within 30 days. The records we bring in stay yours.",
    "Once we've seen your file, we'll tell you when to expect your records.",
    "Before your old account closes, download a full copy for the records we don't bring over.",
    "Busy season? Pick a later day. There's no rush.",
  ],
};

// The closing ask (TrialCta lead="switching").
export const SWITCHING_TALK_CTA = 'Talk to us about your move';

export const SWITCHING_FOOTER_LINK = 'Switching to DoveWatch';
export const SWITCHING_PRICING = {
  question: 'Switching from another system?',
  link: 'See how moving your records works',
};
export const SWITCHING_WHY_LINK = 'Moving from another system? How switching works';

// Shown after the contact form to a home that named another system.
export const SWITCHING_SUCCESS_LINK =
  'Switching from another system? See how moving your records works';

export const SWITCHING_CONTACT = {
  eyebrow: 'Switching to DoveWatch',
  heading: 'Talk to us about your move',
  intro:
    "Tell us what you use today and how far back your cases go. We'll reply within one business day.",
  message: "We'd like help moving our records to DoveWatch.\nOur cases go back to: ",
  submit: 'Send',
  successHeading: 'Message sent',
  successBody: "Thanks. We'll email you within one business day to plan your move.",
  back: 'Back to how switching works',
};
