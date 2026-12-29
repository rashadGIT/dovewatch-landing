import { FolderDown } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { WithYourDataLink } from '@/components/with-your-data-link';
import { PRICING_RECORDS_HEADING, PRICING_RECORDS_LINES } from '@/lib/records-copy';

// The pricing page's promise about leaving (Law 11). Same card and icon as the
// About page's "Your records stay yours" card, so the two read as one promise.
export function RecordsStayYours({ className = '' }: { className?: string }) {
  return (
    <Card data-testid="pricing-records" className={`mx-auto max-w-3xl text-left ${className}`}>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
        <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <FolderDown className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <h2 className="text-lg font-semibold text-foreground">{PRICING_RECORDS_HEADING}</h2>
          <ul className="mt-2 space-y-2 text-base leading-relaxed text-foreground/80">
            {PRICING_RECORDS_LINES.map((line) => (
              <li key={line}>
                <WithYourDataLink text={line} />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Card>
  );
}
