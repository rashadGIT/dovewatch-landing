'use client';

import { useEffect, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input, Textarea } from '@/components/ui/input';
import { submitContactSales } from '@/lib/contact-sales-api';
import { COMPETITOR_PRODUCTS, type CompetitorProduct } from '@/lib/competitors';
import { trackEvent } from '@/lib/analytics';
import { PainQuestion, type PainArea } from '@/components/pain-question';
import { FitQuestions, type ContactRole, type DecisionPath } from '@/components/fit-questions';
import { SWITCHING_CONTACT, SWITCHING_PATH, SWITCHING_SUCCESS_LINK } from '@/lib/switching-copy';

const WALKTHROUGH_MESSAGE = "I'd like a 15-minute walkthrough with our own price list.";

// Why the visitor came, from ?topic=. It only picks copy, pre-fills and the
// analytics label; it is never posted to the backend.
type Topic = 'walkthrough' | 'switching';

// Read the query string in an effect: useSearchParams would force a Suspense
// boundary in the static export.
// undefined until the query has been read, then the topic or null.
function useContactTopic() {
  const [topic, setTopic] = useState<Topic | null | undefined>(undefined);
  useEffect(() => {
    const value = new URLSearchParams(window.location.search).get('topic');
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTopic(value === 'walkthrough' || value === 'switching' ? value : null);
  }, []);
  return topic;
}

const HEADINGS = {
  default: {
    eyebrow: 'Enterprise plan',
    heading: 'Contact sales',
    intro: "Tell us about your locations and we'll follow up to build a plan that fits.",
  },
  walkthrough: {
    eyebrow: 'Your services, your prices',
    heading: 'Get a 15-minute walkthrough',
    intro:
      "Tell us a little about your home and we'll set up a time. If your price list is online, we can show DoveWatch with your own prices.",
  },
  switching: SWITCHING_CONTACT,
};

// What a topic pre-fills, always with one location.
const PREFILL_MESSAGE: Record<Topic, string> = {
  walkthrough: WALKTHROUGH_MESSAGE,
  switching: SWITCHING_CONTACT.message,
};

const SUBMIT_LABEL = {
  default: 'Send to sales',
  walkthrough: 'Request my walkthrough',
  switching: SWITCHING_CONTACT.submit,
};

// The page heading block (eyebrow, title, intro): "Contact sales" for the
// Enterprise plan, or the wording for the topic the visitor arrived with.
export function ContactHeading() {
  const topic = useContactTopic();
  const { eyebrow, heading, intro } = HEADINGS[topic ?? 'default'];
  // Hidden (space kept) until the query is read, so a topic link never flashes
  // "Contact sales" first.
  return (
    <div data-testid="contact-heading" className={topic === undefined ? 'invisible' : undefined}>
      <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
        {eyebrow}
      </p>
      <h1 className="mt-1 text-3xl font-semibold text-foreground">{heading}</h1>
      <p className="mx-auto mt-2 max-w-xl text-muted-foreground">{intro}</p>
    </div>
  );
}

// The card shown once the form is sent. A home that named another system also
// gets the way to /switching (not paper, and not if it came from there).
function SuccessCard({
  heading,
  body,
  backHref,
  backLabel,
  showSwitchingLink,
}: {
  heading: string;
  body: string;
  backHref: string;
  backLabel: string;
  showSwitchingLink: boolean;
}) {
  return (
    <div className="mx-auto mt-8 max-w-md rounded-2xl border border-border bg-card p-6 text-center">
      <h2 className="text-lg font-semibold text-foreground">{heading}</h2>
      <p className="mt-2 text-sm text-muted-foreground">{body}</p>
      {showSwitchingLink && (
        <Link
          href={SWITCHING_PATH}
          className="mt-3 flex min-h-11 items-center justify-center text-sm font-medium text-primary underline underline-offset-2 hover:no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <span>
            {SWITCHING_SUCCESS_LINK} <span aria-hidden="true">&rarr;</span>
          </span>
        </Link>
      )}
      <Link
        href={backHref}
        className="mt-3 inline-flex min-h-11 items-center text-sm text-primary hover:underline"
      >
        {backLabel}
      </Link>
    </div>
  );
}

// Mirrors frontend/src/app/contact-sales/page.tsx's fields and copy,
// submitting to the same backend endpoint directly — so a visitor fills
// this out here instead of being sent to the app just for a form.
export function ContactSalesForm() {
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [previousSoftware, setPreviousSoftware] = useState<CompetitorProduct | ''>('');
  const [painAreas, setPainAreas] = useState<PainArea[]>([]);
  const [contactRole, setContactRole] = useState<ContactRole | ''>('');
  const [decisionPath, setDecisionPath] = useState<DecisionPath | ''>('');
  const topic = useContactTopic();
  const walkthrough = topic === 'walkthrough';

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);

    const data = new FormData(event.currentTarget);
    const baseMessage = String(data.get('message') ?? '').trim();
    const priceList = walkthrough ? String(data.get('priceListUrl') ?? '').trim() : '';
    // The API has no price-list field, so it rides along in the message.
    const message =
      [baseMessage, priceList ? `Price list: ${priceList}` : ''].filter(Boolean).join('\n\n') ||
      undefined;
    try {
      await submitContactSales({
        name: String(data.get('name') ?? ''),
        email: String(data.get('email') ?? ''),
        funeralHomeName: String(data.get('funeralHomeName') ?? ''),
        locationCount: Number(data.get('locationCount')),
        message,
        contactRole: contactRole || undefined,
        // Only a non-owner who chose a role can have a who-decides answer.
        decisionPath: contactRole && contactRole !== 'owner' ? decisionPath || undefined : undefined,
        painAreas: painAreas.length > 0 ? painAreas : undefined,
        previousSoftware: previousSoftware || undefined,
        previousSoftwareOther:
          previousSoftware === 'other'
            ? String(data.get('previousSoftwareOther') ?? '').trim() || undefined
            : undefined,
        painPoint: previousSoftware
          ? String(data.get('painPoint') ?? '').trim() || undefined
          : undefined,
      });
      setSubmitted(true);
      // Counts only, never the labels.
      const params = {
        ...(topic ? { topic } : {}),
        ...(painAreas.length > 0 ? { painAreas: painAreas.length } : {}),
        // Whether a role was given, never which one.
        ...(contactRole ? { roleGiven: true } : {}),
      };
      trackEvent('contact_sales_submit', Object.keys(params).length > 0 ? params : undefined);
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    const showSwitchingLink =
      topic !== 'switching' && previousSoftware !== '' && previousSoftware !== 'paper_spreadsheets';
    if (walkthrough) {
      return (
        <SuccessCard
          heading="Walkthrough requested"
          body="We'll email you within one business day to pick a time."
          backHref="/tour"
          backLabel="Back to the tour"
          showSwitchingLink={showSwitchingLink}
        />
      );
    }
    if (topic === 'switching') {
      return (
        <SuccessCard
          heading={SWITCHING_CONTACT.successHeading}
          body={SWITCHING_CONTACT.successBody}
          backHref={SWITCHING_PATH}
          backLabel={SWITCHING_CONTACT.back}
          showSwitchingLink={false}
        />
      );
    }
    return (
      <SuccessCard
        heading="Request received"
        body="We've received your request and will be in touch shortly."
        backHref="/pricing"
        backLabel="Back to pricing"
        showSwitchingLink={showSwitchingLink}
      />
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      className="mx-auto mt-8 max-w-md space-y-4 rounded-2xl border border-border bg-card p-6 text-left"
    >
      <div className="space-y-1.5">
        <label htmlFor="name" className="text-sm font-medium text-foreground">
          Your name
        </label>
        <Input id="name" name="name" required />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="email" className="text-sm font-medium text-foreground">
          Work email
        </label>
        <Input id="email" name="email" type="email" required />
      </div>

      <FitQuestions
        role={contactRole}
        decisionPath={decisionPath}
        onRoleChange={setContactRole}
        onDecisionPathChange={setDecisionPath}
      />

      <div className="space-y-1.5">
        <label htmlFor="funeralHomeName" className="text-sm font-medium text-foreground">
          Funeral home name
        </label>
        <Input id="funeralHomeName" name="funeralHomeName" required />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="locationCount" className="text-sm font-medium text-foreground">
          Number of locations
        </label>
        <Input
          key={topic ?? 'default'}
          id="locationCount"
          name="locationCount"
          type="number"
          min={1}
          required
          defaultValue={topic ? 1 : undefined}
        />
      </div>

      <PainQuestion value={painAreas} onChange={setPainAreas} />

      {walkthrough && (
        <div className="space-y-1.5">
          <label htmlFor="priceListUrl" className="text-sm font-medium text-foreground">
            Link to your price list (optional)
          </label>
          <Input id="priceListUrl" name="priceListUrl" type="url" maxLength={500} placeholder="https://" />
        </div>
      )}

      <div className="space-y-1.5">
        <label htmlFor="previousSoftware" className="text-sm font-medium text-foreground">
          What do you use today? (optional)
        </label>
        <select
          id="previousSoftware"
          name="previousSoftware"
          value={previousSoftware}
          onChange={(e) => setPreviousSoftware(e.target.value as CompetitorProduct | '')}
          className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <option value="">Choose one</option>
          {COMPETITOR_PRODUCTS.map((p) => (
            <option key={p.value} value={p.value}>
              {p.label}
            </option>
          ))}
        </select>
        <p className="text-xs text-muted-foreground">
          Optional — helps us build what independent homes need.
        </p>
      </div>

      {previousSoftware === 'other' && (
        <div className="space-y-1.5">
          <label htmlFor="previousSoftwareOther" className="text-sm font-medium text-foreground">
            Which software?
          </label>
          <Input id="previousSoftwareOther" name="previousSoftwareOther" maxLength={80} required />
        </div>
      )}

      {previousSoftware && (
        <div className="space-y-1.5">
          <label htmlFor="painPoint" className="text-sm font-medium text-foreground">
            What&apos;s one thing you&apos;d fix about it? (optional)
          </label>
          <Textarea id="painPoint" name="painPoint" rows={3} maxLength={1000} />
        </div>
      )}

      <div className="space-y-1.5">
        <label htmlFor="message" className="text-sm font-medium text-foreground">
          Anything else we should know? (optional)
        </label>
        <Textarea
          key={topic ?? 'default'}
          id="message"
          name="message"
          // Tall enough to show every pre-filled line on a phone.
          rows={topic === 'switching' ? 5 : 3}
          maxLength={4400}
          defaultValue={topic ? PREFILL_MESSAGE[topic] : undefined}
        />
      </div>

      {error && (
        <div className="rounded-md bg-destructive-bg px-3 py-2 text-sm text-destructive">
          {error}
        </div>
      )}

      <Button type="submit" disabled={submitting} className="w-full disabled:opacity-60">
        {submitting ? 'Sending…' : SUBMIT_LABEL[topic ?? 'default']}
      </Button>
    </form>
  );
}
