'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ImageOff } from 'lucide-react';
import Link from 'next/link';
import { ButtonLink, Button } from '@/components/ui/button';
import { usePlanSummary } from '@/components/starting-price';
import { appLinks } from '@/lib/app-links';
import { trackEvent } from '@/lib/analytics';
import { signupsClosed } from '@/lib/signups';
import { SignupsClosedNotice } from '@/components/signups-closed';
import { QuoteCard, useTestimonials } from '@/components/testimonials';
import type { PublicQuote } from '@/lib/testimonials-api';
import { formatPrice } from '@/lib/plans-api';
import { TOUR_STEPS, type TourStep } from '@/content/tour';

const TOTAL = TOUR_STEPS.length;

// A step image, or a quiet labelled frame when the file isn't there (yet).
function StepFrame({ step, index }: { step: TourStep; index: number }) {
  const [missing, setMissing] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);
  // The server-rendered <img> can fail before React attaches onError.
  useEffect(() => {
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth === 0) setMissing(true);
  }, []);
  return (
    <div
      className="relative aspect-[4/5] w-full overflow-hidden rounded-xl border border-border bg-secondary shadow-sm sm:aspect-[16/10]"
      data-testid="tour-frame"
    >
      {missing ? (
        <div
          role="img"
          aria-label={step.alt}
          className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-secondary to-accent px-6 text-center"
        >
          <ImageOff className="h-6 w-6 text-muted-foreground" aria-hidden="true" />
          <p className="text-sm font-medium text-foreground">Screenshot coming</p>
          <p className="text-xs text-muted-foreground">Step {index + 1}: {step.title}</p>
        </div>
      ) : (
        <picture>
          <source media="(max-width: 639px)" srcSet={step.image.mobile} type="image/webp" />
          <img
            ref={imgRef}
            src={step.image.desktop}
            alt={step.alt}
            className="h-full w-full object-cover object-top"
            onError={() => setMissing(true)}
          />
        </picture>
      )}
      <span
        className="absolute left-3 top-3 rounded-full border border-border bg-card/95 px-3 py-1 text-xs font-medium text-muted-foreground shadow-sm"
        data-testid="sample-label"
      >
        Sample funeral home
      </span>
      <span
        className="absolute -translate-x-1/2 -translate-y-1/2"
        style={{ left: `${step.hotspot.x}%`, top: `${step.hotspot.y}%` }}
        data-testid="hotspot"
        role="img"
        aria-label={step.hotspot.label}
        title={step.hotspot.label}
      >
        <span className="relative flex h-6 w-6">
          <span
            aria-hidden="true"
            className="absolute inset-0 rounded-full bg-primary/40 motion-safe:animate-ping"
          />
          <span className="relative m-auto h-3.5 w-3.5 rounded-full border-2 border-white bg-primary shadow" />
        </span>
      </span>
    </div>
  );
}

export function TourPlayer() {
  // 0..TOTAL-1 are steps; TOTAL is the end card.
  const [index, setIndex] = useState(0);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const regionRef = useRef<HTMLDivElement>(null);
  const moved = useRef(false);
  const labelId = useId();
  const atEnd = index === TOTAL;
  const { loading: plansLoading, startingCents, trialDays, noPlans } = usePlanSummary();
  const closed = signupsClosed();
  // Fetched on mount, so the quote is in place before the end card is reached.
  const [quote] = useTestimonials('tour');
  // Frozen on entering the end card, so a late response can't push it around.
  const [endQuote, setEndQuote] = useState<PublicQuote | null | undefined>(undefined);
  if (atEnd && endQuote === undefined) setEndQuote(quote ?? null);
  if (!atEnd && endQuote !== undefined) setEndQuote(undefined);
  const step = atEnd ? null : TOUR_STEPS[index];

  const go = (next: number) => {
    moved.current = true;
    setIndex(Math.min(TOTAL, Math.max(0, next)));
  };

  // Arrow keys work when the tour has focus or nothing is focused. They are
  // ignored anywhere else (header, nav, form fields, editable content).
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.defaultPrevented) return;
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
      // The target can be the document itself (not an element), which counts as "nothing focused".
      const target = event.target instanceof HTMLElement ? event.target : null;
      if (target && target !== document.body && target !== document.documentElement) {
        if (/^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName) || target.isContentEditable) return;
        if (target.closest('header, nav')) return;
        if (!regionRef.current?.contains(target)) return;
      }
      setIndex((i) => {
        const next = event.key === 'ArrowRight' ? Math.min(TOTAL, i + 1) : Math.max(0, i - 1);
        return next;
      });
      moved.current = true;
    }
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, []);

  // Move focus to the new step's heading, but not on first load. The heading
  // is described by the "Step N of 7" label, so a screen reader reads both.
  useEffect(() => {
    if (moved.current) headingRef.current?.focus();
  }, [index]);

  return (
    <div ref={regionRef}>
      {step ? (
        <div className="grid items-center gap-x-12 gap-y-6 lg:grid-cols-[1.5fr_1fr]">
          <div className="lg:col-start-1 lg:row-span-2 lg:row-start-1"><StepFrame key={index} step={step} index={index} /></div>
          <div className="order-first lg:order-none lg:col-start-2 lg:row-start-1 lg:self-end">
            <p
              id={labelId}
              className="text-xs font-semibold uppercase tracking-widest text-muted-foreground"
            >
              Step {index + 1} of {TOTAL}
            </p>
            <h2
              ref={headingRef}
              tabIndex={-1}
              aria-describedby={labelId}
              className="mt-2 text-2xl font-semibold text-foreground outline-none sm:text-3xl"
            >
              {step.title}
            </h2>
          </div>
          <p className="text-base leading-relaxed text-muted-foreground lg:col-start-2 lg:row-start-2 lg:self-start">
            {step.body}
          </p>
        </div>
      ) : (
        <div className="mx-auto max-w-xl rounded-2xl border border-border bg-card px-6 py-12 text-center">
          {closed ? (
            <>
              <h2
                ref={headingRef}
                tabIndex={-1}
                className="text-2xl font-semibold text-foreground outline-none sm:text-3xl"
              >
                That&apos;s the tour
              </h2>
              <SignupsClosedNotice className="mt-5" />
            </>
          ) : (
            <>
              <h2
                ref={headingRef}
                tabIndex={-1}
                className="text-2xl font-semibold text-foreground outline-none sm:text-3xl"
              >
                See it with your own prices
              </h2>
              <p className="mt-3 text-muted-foreground">
                In 15 minutes we&apos;ll walk through DoveWatch with your own price list and your own
                services.
              </p>
              <div className="mt-7 flex flex-col items-stretch justify-center gap-3 sm:flex-row">
                <ButtonLink
                  href="/contact?topic=walkthrough"
                  className="min-h-11 px-6"
                  onClick={() => trackEvent('walkthrough_click', { placement: 'tour_end' })}
                >
                  Get a 15-minute walkthrough
                </ButtonLink>
                <ButtonLink
                  href={appLinks.trial}
                  variant="outline"
                  className="min-h-11 px-6"
                  onClick={() => trackEvent('trial_start_click', { placement: 'tour_end' })}
                >
                  Start your free trial
                </ButtonLink>
              </div>
              {/* Shown once the plans settle, so the line never grows a price mid-read. */}
              <div className="mt-5 min-h-10 text-sm text-foreground/80">
                {!plansLoading && !noPlans && (
                  <>
                    <p>
                      Or try it yourself: {trialDays} days free
                      {startingCents !== null && `, from ${formatPrice(startingCents)} a month`}.
                    </p>
                    <p>We ask for a card to start. Cancel within the {trialDays} days and you pay nothing.</p>
                  </>
                )}
              </div>
              {endQuote && (
                <div data-testid="tour-testimonial" className="mb-4 mt-5 border-t border-border pt-5">
                  <QuoteCard quote={endQuote} compact />
                </div>
              )}
            </>
          )}
          <button
            type="button"
            onClick={() => go(0)}
            className="mt-1 inline-flex min-h-11 items-center text-sm font-medium text-primary underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            Replay the tour
          </button>
        </div>
      )}

      <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
        <Button variant="outline" onClick={() => go(index - 1)} disabled={index === 0} className="disabled:opacity-40">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back
        </Button>
        <ol className="order-last flex w-full items-center justify-center gap-1 sm:order-none sm:w-auto" aria-label="Tour progress">
          {TOUR_STEPS.map((s, i) => (
            <li key={s.title}>
              <button
                type="button"
                aria-label={`Go to step ${i + 1}: ${s.title}`}
                aria-current={i === index ? 'step' : undefined}
                onClick={() => go(i)}
                className="group inline-flex h-8 w-8 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                <span
                  className={`block h-2.5 rounded-full transition-all motion-reduce:transition-none ${
                    i === index ? 'w-6 bg-primary' : 'w-2.5 bg-border group-hover:bg-muted-foreground'
                  }`}
                />
              </button>
            </li>
          ))}
        </ol>
        <Button onClick={() => go(index + 1)} disabled={atEnd} className="disabled:opacity-40">
          {index === TOTAL - 1 ? (closed ? 'Finish' : 'See it with your prices') : 'Next'} <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Button>
      </div>
      {!atEnd && !closed && (
        <p className="mt-5 text-center">
          <Link
            href="/contact?topic=walkthrough"
            className="inline-flex min-h-11 items-center text-sm text-primary underline"
          >
            Skip ahead: get a 15-minute walkthrough
          </Link>
        </p>
      )}
      <p className="mt-3 hidden text-center text-xs text-muted-foreground [@media(pointer:fine)]:block">
        Tip: use the arrow keys to move between steps.
      </p>
    </div>
  );
}
