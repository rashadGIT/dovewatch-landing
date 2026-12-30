'use client';

// Real customer quotes (Law 43). Renders nothing below a page's minimum, when
// the request fails and once signups are closed. Quotes are printed word for
// word as text, each with its connection notes directly under it. Not
// interactive, and no scores or counts next to them.
import { useEffect, useId, useRef, useState, type Ref } from 'react';
import { Button } from '@/components/ui/button';
import { signupsClosed } from '@/lib/signups';
import {
  getTestimonials,
  MINIMUM_QUOTES,
  type PublicQuote,
  type TestimonialPlacement,
} from '@/lib/testimonials-api';
import {
  DISCLOSURE_LINES,
  formatCredit,
  SHOW_MORE_LABEL,
  TESTIMONIALS_HEADING,
} from '@/lib/testimonials-copy';

/** The quotes to show for a placement; empty while loading or below the minimum. */
export function useTestimonials(placement: TestimonialPlacement): PublicQuote[] {
  const [quotes, setQuotes] = useState<PublicQuote[]>([]);
  const closed = signupsClosed();

  useEffect(() => {
    if (closed) return;
    let active = true;
    getTestimonials(placement)
      .then((data) => {
        if (active && data.length >= MINIMUM_QUOTES[placement]) setQuotes(data);
      })
      .catch(() => {
        // Hidden on failure; nothing to show.
      });
    return () => {
      active = false;
    };
  }, [placement, closed]);

  return quotes;
}

interface QuoteCardProps {
  quote: PublicQuote;
  /** The smaller, borderless form used inside the tour's end card. */
  compact?: boolean;
  className?: string;
  ref?: Ref<HTMLElement>;
  tabIndex?: number;
}

export function QuoteCard({ quote, compact = false, className = 'flex', ref, tabIndex }: QuoteCardProps) {
  const credit = formatCredit(quote.credit);
  return (
    <figure
      ref={ref}
      tabIndex={tabIndex}
      data-testid="quote-card"
      className={`h-full min-w-0 flex-col text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
        compact ? '' : 'rounded-xl border border-border bg-secondary/50 p-6'
      } ${className}`}
    >
      <span
        aria-hidden="true"
        className={`block select-none font-serif leading-none text-primary/50 ${compact ? 'h-5 text-4xl' : 'h-6 text-5xl'}`}
      >
        &ldquo;
      </span>
      <blockquote
        className={`mt-2 max-w-[65ch] whitespace-pre-line break-words text-foreground ${compact ? 'text-base' : 'text-lg'}`}
      >
        <p>{quote.text}</p>
      </blockquote>
      <figcaption className="flex flex-1 flex-col pt-4">
        <p className="break-words text-sm text-muted-foreground">
          <span className="font-medium text-foreground">{credit.lead}</span>
          {credit.rest}
        </p>
        {credit.note && <p className="text-sm text-muted-foreground">{credit.note}</p>}
        {quote.disclosures.length > 0 && (
          <div className="mt-auto pt-4">
            <ul className="space-y-2 border-t border-border pt-3 text-sm text-foreground/80">
              {quote.disclosures.map((code) => (
                <li key={code}>{DISCLOSURE_LINES[code]}</li>
              ))}
            </ul>
          </div>
        )}
      </figcaption>
    </figure>
  );
}

// Home: 3 across, 4 or 5 as a 2x2, 6 as 3x2. Three
// columns need a large screen; below that the cards stack, and 6 start at 3.
// Elsewhere: at most 2.
function HomeQuotes({ quotes }: { quotes: PublicQuote[] }) {
  const [expanded, setExpanded] = useState(false);
  const fourthRef = useRef<HTMLElement>(null);
  const gridId = useId();
  const shown = quotes.slice(0, quotes.length >= 6 ? 6 : quotes.length >= 4 ? 4 : 3);
  const folds = shown.length === 6;

  useEffect(() => {
    if (expanded) fourthRef.current?.focus();
  }, [expanded]);

  return (
    <>
      <div id={gridId} className={`mt-8 grid gap-4 ${shown.length === 4 ? 'md:grid-cols-2' : 'lg:grid-cols-3'}`}>
        {shown.map((quote, i) => (
          <QuoteCard
            key={i}
            quote={quote}
            ref={i === 3 ? fourthRef : undefined}
            tabIndex={folds && i === 3 ? -1 : undefined}
            className={folds && !expanded && i >= 3 ? 'hidden lg:flex' : 'flex'}
          />
        ))}
      </div>
      {folds && !expanded && (
        <div className="mt-4 text-center lg:hidden">
          <Button
            type="button"
            variant="outline"
            className="min-h-11"
            aria-expanded={false}
            aria-controls={gridId}
            onClick={() => setExpanded(true)}
          >
            {SHOW_MORE_LABEL}
          </Button>
        </div>
      )}
    </>
  );
}

interface TestimonialsProps {
  placement: Exclude<TestimonialPlacement, 'tour'>;
  className?: string;
}

export function Testimonials({ placement, className = '' }: TestimonialsProps) {
  const quotes = useTestimonials(placement);
  const headingId = useId();
  if (quotes.length === 0) return null;

  const home = placement === 'home';
  const pair = quotes.slice(0, 2);
  const content = (
    <>
      <h2 id={headingId} className="text-center text-2xl font-semibold text-foreground">
        {TESTIMONIALS_HEADING}
      </h2>
      {home ? (
        <HomeQuotes quotes={quotes} />
      ) : (
        <div className={`mt-6 grid gap-4 ${pair.length === 2 ? 'md:grid-cols-2' : ''}`}>
          {pair.map((quote, i) => (
            <QuoteCard key={i} quote={quote} />
          ))}
        </div>
      )}
    </>
  );

  return (
    <section
      aria-labelledby={headingId}
      data-testid="testimonials"
      className={home ? `border-t border-border ${className}` : `mx-auto w-full max-w-2xl ${className}`}
    >
      {home ? <div className="mx-auto w-full max-w-5xl px-6 py-16">{content}</div> : content}
    </section>
  );
}
