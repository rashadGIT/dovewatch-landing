// DoveWatch's own words around customer quotes (Law 43). The frontend keeps an
// identical copy of these strings for the director's preview, and the wording
// is legally reviewed, so change both together. Author words are never edited.
import type { DisclosureCode, FamilyFeature, FamilyRelationship, PublicQuote } from '@/lib/testimonials-api';

export const TESTIMONIALS_HEADING = 'In their own words';
export const SHOW_MORE_LABEL = 'Show 3 more';

/** The material-connection note shown under a quote, one line per code. */
export const DISCLOSURE_LINES: Record<DisclosureCode, string> = {
  founding: 'Their home joined as a Founding home, with a lower DoveWatch price while it stays subscribed.',
  promo: 'Their home got free months of DoveWatch through an early-access offer.',
  referral_trial: 'Their home started with a free DoveWatch trial after another home referred it.',
  referral_reward: 'Their home has earned DoveWatch account credit for referring other homes.',
  discount: 'Their home has had DoveWatch free or at a discount.',
  insider_employee: 'Works for DoveWatch or does paid work for it.',
  insider_family: 'Is related to someone who works at DoveWatch.',
  insider_friend_or_advisor: "Is a friend of, or advisor to, DoveWatch's founder.",
};

export const RELATIONSHIP_PHRASES: Record<FamilyRelationship, string> = {
  daughter: 'a daughter',
  son: 'a son',
  wife: 'a wife',
  husband: 'a husband',
  partner: 'a partner',
  mother: 'a mother',
  father: 'a father',
  sister: 'a sister',
  brother: 'a brother',
  granddaughter: 'a granddaughter',
  grandson: 'a grandson',
  aunt: 'an aunt',
  uncle: 'an uncle',
  niece: 'a niece',
  nephew: 'a nephew',
  family_friend: 'a family friend',
  relative: 'a relative',
};

export const FEATURE_PHRASES: Record<FamilyFeature, string> = {
  portal: 'the family portal',
  esign: 'signing papers online',
  updates: 'updates from the funeral home',
  forms: 'the online forms',
};

const STATE_NAMES: Record<string, string> = {
  AL: 'Alabama', AK: 'Alaska', AZ: 'Arizona', AR: 'Arkansas', CA: 'California', CO: 'Colorado',
  CT: 'Connecticut', DE: 'Delaware', DC: 'District of Columbia', FL: 'Florida', GA: 'Georgia',
  HI: 'Hawaii', ID: 'Idaho', IL: 'Illinois', IN: 'Indiana', IA: 'Iowa', KS: 'Kansas',
  KY: 'Kentucky', LA: 'Louisiana', ME: 'Maine', MD: 'Maryland', MA: 'Massachusetts',
  MI: 'Michigan', MN: 'Minnesota', MS: 'Mississippi', MO: 'Missouri', MT: 'Montana',
  NE: 'Nebraska', NV: 'Nevada', NH: 'New Hampshire', NJ: 'New Jersey', NM: 'New Mexico',
  NY: 'New York', NC: 'North Carolina', ND: 'North Dakota', OH: 'Ohio', OK: 'Oklahoma',
  OR: 'Oregon', PA: 'Pennsylvania', RI: 'Rhode Island', SC: 'South Carolina', SD: 'South Dakota',
  TN: 'Tennessee', TX: 'Texas', UT: 'Utah', VT: 'Vermont', VA: 'Virginia', WA: 'Washington',
  WV: 'West Virginia', WI: 'Wisconsin', WY: 'Wyoming',
};

/** "OH" reads as "Ohio"; a full name passes through. */
export function stateName(state: string): string {
  return STATE_NAMES[state] ?? state;
}

export interface Credit {
  /** The name or role, set in a heavier weight. */
  lead: string;
  /** The rest of the first line, starting with its comma; may be empty. */
  rest: string;
  /** Families only: the second line, naming the feature. */
  note: string | null;
}

/**
 * The attribution level alone decides which fields are printed, so a field the
 * author didn't choose is never shown even if it arrives.
 */
export function formatCredit(credit: PublicQuote['credit']): Credit {
  if (credit.kind === 'family') {
    return {
      lead: credit.nameOrInitial,
      rest: `, ${RELATIONSHIP_PHRASES[credit.relationship]} in ${stateName(credit.state)}`,
      note: `On ${FEATURE_PHRASES[credit.feature]}`,
    };
  }
  const { attribution, name, title, home, city, state } = credit;
  const fields =
    attribution === 'full'
      ? [name, title, home, city, stateName(state)]
      : attribution === 'name_title_state'
        ? [name, title, stateName(state)]
        : [title, stateName(state)];
  const [lead = '', ...others] = fields.filter((field): field is string => Boolean(field));
  return { lead, rest: others.map((field) => `, ${field}`).join(''), note: null };
}
