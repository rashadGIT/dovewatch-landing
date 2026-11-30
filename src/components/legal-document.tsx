import type { ReactNode } from 'react';
import { Section } from '@/components/ui/section';

export type LegalSection = { id: string; title: string; body: ReactNode };

/** Shared layout for /terms and /privacy: title, date, table of contents, numbered sections. */
export function LegalDocument({
  title,
  lastUpdated,
  intro,
  sections,
}: {
  title: string;
  lastUpdated: string;
  intro?: ReactNode;
  sections: LegalSection[];
}) {
  return (
    <Section>
      <h1 className="text-3xl font-semibold text-foreground">{title}</h1>
      <p className="mt-2 text-sm text-muted-foreground">Last updated {lastUpdated}</p>
      {intro && (
        <div className="mt-6 space-y-4 leading-relaxed text-muted-foreground [&_a]:underline [&_a:hover]:text-foreground">
          {intro}
        </div>
      )}

      <nav aria-label="On this page" className="mt-8 rounded-lg border border-border p-5">
        <p className="text-sm font-medium text-foreground">On this page</p>
        <ol className="mt-3 grid gap-x-8 gap-y-1.5 text-sm text-muted-foreground sm:grid-cols-2">
          {sections.map((s, i) => (
            <li key={s.id}>
              <a href={`#${s.id}`} className="hover:text-foreground">
                {i + 1}. {s.title}
              </a>
            </li>
          ))}
        </ol>
      </nav>

      <div className="mt-10 space-y-10">
        {sections.map((s, i) => (
          <section
            key={s.id}
            id={s.id}
            aria-labelledby={`${s.id}-heading`}
            className="scroll-mt-24"
          >
            <h2 id={`${s.id}-heading`} className="text-lg font-semibold text-foreground">
              {i + 1}. {s.title}
            </h2>
            <div className="mt-3 space-y-4 leading-relaxed text-muted-foreground [&_a]:underline [&_a:hover]:text-foreground">
              {s.body}
            </div>
          </section>
        ))}
      </div>
    </Section>
  );
}
