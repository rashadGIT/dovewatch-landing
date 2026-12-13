import { useId } from 'react';
import { Card } from '@/components/ui/card';

type PreviewItem = { name: string; price: string; tag?: string };
type PreviewGroup = { title: string; note?: string; items: PreviewItem[] };

const groups: PreviewGroup[] = [
  {
    title: 'Professional Services',
    items: [
      {
        name: 'Basic Services of Funeral Director and Staff',
        price: '$1,995',
        tag: 'Non-declinable',
      },
      { name: 'Transfer of Remains to Funeral Home', price: '$395' },
    ],
  },
  {
    title: 'Facilities',
    items: [{ name: 'Use of Facilities for Viewing and Visitation', price: '$495' }],
  },
  {
    title: 'Merchandise',
    items: [{ name: 'Cremation Urn — Brushed Brass', price: '$295' }],
  },
  {
    title: 'Cash Advance Items',
    note: 'Charges we pay to others on your behalf.',
    items: [
      { name: 'Death Certificate Copies (per copy)', price: '$25' },
      { name: 'Newspaper Obituary Notice', price: '$275' },
    ],
  },
];

export function PriceListPreview() {
  const titleId = useId();
  return (
    <Card aria-labelledby={titleId} role="group" className="p-5 shadow-sm sm:p-6">
      <p id={titleId} className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
        Sample price list
      </p>
      <div className="mt-4 space-y-5">
        {groups.map((group) => (
          <div key={group.title}>
            <h3 className="border-b border-border pb-1.5 text-sm font-semibold text-foreground">
              {group.title}
            </h3>
            {group.note ? (
              <p className="mt-1.5 text-xs text-muted-foreground">{group.note}</p>
            ) : null}
            <ul className="mt-1">
              {group.items.map((item) => (
                <li
                  key={item.name}
                  className="flex items-baseline justify-between gap-4 py-1.5 text-sm"
                >
                  <span className="text-foreground">
                    {item.name}
                    {item.tag ? (
                      <span className="ml-2 inline-block whitespace-nowrap rounded-full border border-border bg-secondary px-2 py-0.5 text-xs font-medium text-secondary-foreground">
                        {item.tag}
                      </span>
                    ) : null}
                  </span>
                  <span className="shrink-0 font-medium tabular-nums text-foreground">
                    {item.price}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Card>
  );
}
