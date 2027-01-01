// The tour is a sample funeral home with fictional families. Screenshots live
// in public/tour/step-N-{desktop,mobile}.webp and are supplied separately;
// until a file exists the page shows a labelled placeholder frame.
export interface TourStep {
  image: { desktop: string; mobile: string };
  alt: string;
  title: string;
  body: string;
  /** Position over the image, in percent from the top-left. */
  hotspot: { x: number; y: number; label: string };
}

function image(n: number) {
  return { desktop: `/tour/step-${n}-desktop.webp`, mobile: `/tour/step-${n}-mobile.webp` };
}

export const TOUR_STEPS: TourStep[] = [
  {
    image: image(1),
    alt: 'The online intake form a family fills in, with the first page of questions about their loved one.',
    title: 'A family starts online',
    body: 'The family fills in a guided form from their phone, at home. No paper packet, and nothing to re-type at the office.',
    hotspot: { x: 50, y: 34, label: 'The family’s guided intake form' },
  },
  {
    image: image(2),
    alt: 'A new case on the staff dashboard, already holding the family’s contacts and details.',
    title: 'The case builds itself',
    body: 'The moment the form is sent, a case appears with the contacts, details and checklist already in place.',
    hotspot: { x: 28, y: 22, label: 'The new case, created for you' },
  },
  {
    image: image(3),
    alt: 'A case checklist with several required steps checked off and one still open.',
    title: 'Nothing slips through',
    body: 'Steps check off as the work is done or a document is added. A case can’t close with one still open unless a funeral director signs it off with a reason.',
    hotspot: { x: 62, y: 48, label: 'Required steps, checked off as you go' },
  },
  {
    image: image(4),
    alt: 'A Texas case showing state paperwork fields filled in and a list of upcoming deadlines.',
    title: 'Texas deadlines, tracked',
    body: 'DoveWatch fills in the fields it already knows and tracks the Texas deadlines for each case. You stay in charge of every form and still file through TxEVER.',
    hotspot: { x: 70, y: 40, label: 'Deadlines for this case' },
  },
  {
    image: image(5),
    alt: 'A case marked as a veteran, with the VA steps added to its checklist.',
    title: 'Veterans, handled',
    body: 'Mark a case as a veteran and the VA steps are added to its checklist automatically.',
    hotspot: { x: 36, y: 30, label: 'Veteran steps, added for you' },
  },
  {
    image: image(6),
    alt: 'A General Price List with a dated publish button and itemized charges.',
    title: 'Your price list, laid out the FTC way',
    body: 'Your General Price List is laid out to follow the FTC Funeral Rule, published on your own page, and dated each time you publish.',
    hotspot: { x: 54, y: 62, label: 'Publish your dated price list' },
  },
  {
    image: image(7),
    alt: 'A summary of a finished case listing the steps DoveWatch completed and tracked along the way.',
    title: 'What DoveWatch did for you',
    body: 'A finished case shows what was filled in, what was checked off and what was tracked, so nothing depends on memory.',
    hotspot: { x: 50, y: 28, label: 'Everything done on this case' },
  },
];
