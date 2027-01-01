import { useId } from 'react';
import { Check } from 'lucide-react';
import { Card } from '@/components/ui/card';

// Law 26: the case steps that can't go ahead yet, and what a family is shown.
// Shared by the Home and Features pages so the two can't drift apart. Every
// line describes a block the product already enforces.
export const NOT_YET_HEADING = "When the answer is 'not yet', DoveWatch says it for you.";

export const NOT_YET_LINES = [
  "Too soon for cremation? It shows the exact time it's ready.",
  'Missing a signature? It says which one.',
  "A case that isn't done can't be closed.",
];

// A made-up home and date, for the mock only.
export const SAMPLE_HOME_NAME = 'Sample Family Funeral Home';
export const SAMPLE_FAMILY_SENTENCE =
  'We wait a full 48 hours after a death before any cremation, and our system checks it for us. The earliest we can go ahead is Thursday, January 7, at 3:40 PM.';

export function NotYet({ className = '' }: { className?: string }) {
  const headingId = useId();
  const mockId = useId();
  return (
    <section aria-labelledby={headingId} className={className}>
      <div className="grid items-center gap-10 md:grid-cols-2 md:gap-12">
        <div>
          <h2 id={headingId} className="text-2xl font-semibold text-foreground">
            {NOT_YET_HEADING}
          </h2>
          <ul className="mt-6 space-y-4">
            {NOT_YET_LINES.map((line) => (
              <li key={line} className="flex gap-3 text-base text-muted-foreground">
                <Check className="mt-1 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                <span>{line}</span>
              </li>
            ))}
          </ul>
        </div>
        {/* A picture of the screen, not a working one: no buttons. */}
        <Card role="group" aria-labelledby={mockId} className="p-5 text-center shadow-sm sm:p-6">
          <p
            id={mockId}
            className="text-xs font-medium uppercase tracking-wide text-muted-foreground"
          >
            Sample family view
          </p>
          <p className="mt-5 text-sm font-semibold text-muted-foreground">{SAMPLE_HOME_NAME}</p>
          <p className="mt-3 text-balance text-xl leading-relaxed text-foreground sm:text-2xl sm:leading-relaxed">
            {/* Keeps "at 3:40 PM." together so the time never sits alone on a line. */}
            {SAMPLE_FAMILY_SENTENCE.replace(/ (\d{1,2}), at (\d{1,2}:\d{2}) PM/, '\u00a0$1,\u00a0at\u00a0$2\u00a0PM')}
          </p>
        </Card>
      </div>
    </section>
  );
}
