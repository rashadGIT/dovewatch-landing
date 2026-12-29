import { render, screen, within } from '@testing-library/react';
import YourDataPage, { metadata } from '@/app/your-data/page';
import TermsPage from '@/app/terms/page';
import { YourData } from '@/components/your-data';
import { EXPORT_LINE } from '@/lib/about-copy';
import { PRICING_RECORDS_LINES } from '@/lib/records-copy';
import { TERMS_CONTROL, YOUR_DATA_UPDATED } from '@/lib/data-promises';
import sitemap from '@/app/sitemap';

const text = (el: Element) => (el.textContent ?? '').replace(/\s+/g, ' ');
const section = (container: HTMLElement, id: string) => text(container.querySelector(`section#${id}`)!);

const STEWARD = "We've named a person to carry out these steps if the founder can't.";
const RESERVE = 'We keep money set aside to keep the app open view-only for the full 12 months.';

describe('/your-data', () => {
  it('opens with the heading, the lead and the date', () => {
    const { container } = render(<YourDataPage />);

    expect(screen.getByRole('heading', { level: 1, name: 'Your records, start to finish' })).toBeInTheDocument();
    expect(text(container)).toContain(
      "Your families' records belong to your funeral home. Here's how you keep them, whatever happens to your account or to us.",
    );
    expect(screen.getByText(`Updated ${YOUR_DATA_UPDATED}`)).toBeInTheDocument();
  });

  it('gives the three cases at a glance, using the shared records sentences', () => {
    const { container } = render(<YourDataPage />);

    const terms = [...container.querySelectorAll('dt')].map((el) => el.textContent);
    expect(terms).toEqual(['Any time', 'If you cancel', 'If we decide to close']);
    const details = [...container.querySelectorAll('dd')].map(text);
    expect(details).toEqual([
      PRICING_RECORDS_LINES[0],
      // The page doesn't point at itself by name; the link names the section.
      PRICING_RECORDS_LINES[2].replace('Your data', 'What if DoveWatch closes?'),
      "90 days' notice, then 12 months to view and download, about 15 months in all.",
    ]);
    expect(screen.getByRole('link', { name: 'What if DoveWatch closes?' })).toHaveAttribute('href', '#if-we-close');
  });

  it('carves a shutdown out of "kept until you ask"', () => {
    expect(PRICING_RECORDS_LINES[2]).toContain('or until DoveWatch closes (see Your data)');
    expect(EXPORT_LINE).toContain('or until DoveWatch closes (see Your data)');
    expect([...PRICING_RECORDS_LINES, EXPORT_LINE].join(' ')).not.toMatch(/read-only/i);
  });

  it('lists the six steps of a closure, word for word', () => {
    const { container } = render(<YourDataPage />);

    const steps = [...container.querySelectorAll('section#if-we-close ol > li')].map(text);
    expect(steps).toEqual([
      'If we decide to close, we email your account owner and every funeral director on your account at least 90 days before your account becomes view-only. Keep your email address up to date in Settings.',
      "For those 90 days you can keep working as usual. You won't be charged for any time after them, and we'll refund anything you've already paid for that time.",
      'Then your account stays open for 12 months so you can view and download your records, but not change them.',
      'We send reminders 60, 30 and 7 days before access ends.',
      'The service then stops. After that date, memorial pages and the family portal go offline, so let families know in good time.',
      "Within 30 days after access ends, we delete your records from our systems, and backup copies are erased within 35 days after that. If you used custody tracking, its sealed audit log is kept until its 10-year retention period ends. This replaces our usual promise to keep a cancelled account's records until you ask us to delete them.",
    ]);
  });

  it('covers a sudden closure, a deleted account and the limits', () => {
    const { container } = render(<YourDataPage />);

    expect(section(container, 'sudden')).toContain(
      "A small company can close without warning, for example through bankruptcy or the founder's death.",
    );
    expect(section(container, 'sudden')).toContain(
      "In that case we can't promise 90 days' notice. Your best protection is your own copy: we suggest downloading one every three months.",
    );
    expect(section(container, 'deleted')).toContain(
      "Deleting closes it right away, and it isn't reopened if DoveWatch closes.",
    );
    expect(section(container, 'limits')).toContain(
      'That the app runs after the view-only period ends. Your downloaded copy is the one that lasts, so keep it somewhere safe and backed up for as long as your state requires.',
    );
    expect(text(container)).toContain(TERMS_CONTROL);
  });

  it('claims no steward, reserve or custody deletion while the switches are off', () => {
    const { container } = render(<YourDataPage />);

    expect(text(container)).not.toContain(STEWARD);
    expect(text(container)).not.toContain(RESERVE);
    expect(text(container)).not.toContain('and is then deleted');
  });

  it('adds each sentence when its switch is on', () => {
    const { container } = render(<YourData stewardNamed reserveFunded custodyDeletionConfirmed />);

    expect(section(container, 'sudden')).toContain(STEWARD);
    expect(section(container, 'sudden')).toContain(RESERVE);
    expect(text(container)).toContain('10-year retention period ends and is then deleted.');
  });

  // C-8: the page says "view-only"; "read-only" is for the legal pages.
  it.each([
    ['off', false],
    ['on', true],
  ])('never says read-only with the switches %s', (_label, on) => {
    const { container } = render(
      <YourData stewardNamed={on} reserveFunded={on} custodyDeletionConfirmed={on} />,
    );
    expect(text(container)).not.toMatch(/read[- ]only/i);
  });

  // C-5. This fails once #56 adds section#ownership-change, on purpose: move the
  // link there and restore the notice and cancel wording.
  it('links the sale question to the Terms section that exists', () => {
    const terms = render(<TermsPage />);
    const target = terms.container.querySelector('section#ownership-change') ? 'ownership-change' : 'general';
    expect(terms.container.querySelector(`section#${target}`)).not.toBeNull();
    expect(terms.container.querySelector('section#closing')).not.toBeNull();
    terms.unmount();

    const { container } = render(<YourDataPage />);
    const sold = container.querySelector<HTMLElement>('section#sold')!;
    expect(within(sold).getByRole('link', { name: 'Terms' })).toHaveAttribute('href', `/terms#${target}`);
    expect(text(sold)).toContain('Our Terms say what happens if DoveWatch is sold.');
    expect(text(sold)).not.toMatch(/notice|cancel/i);
    expect(screen.getByRole('link', { name: 'Read that part of our Terms' })).toHaveAttribute(
      'href',
      '/terms#closing',
    );
  });

  it('has its own canonical and is in the sitemap', () => {
    expect(metadata.alternates).toEqual({ canonical: '/your-data' });
    expect(sitemap().map((entry) => entry.url)).toContain('https://dovewatch.com/your-data');
  });
});
