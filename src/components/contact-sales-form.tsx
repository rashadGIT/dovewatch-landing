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

const WALKTHROUGH_MESSAGE = "I'd like a 15-minute walkthrough with our own price list.";

// Read the query string in an effect: useSearchParams would force a Suspense
// boundary in the static export.
function useWalkthroughTopic() {
  const [walkthrough, setWalkthrough] = useState(false);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setWalkthrough(new URLSearchParams(window.location.search).get('topic') === 'walkthrough');
  }, []);
  return walkthrough;
}

// The page heading block (eyebrow, title, intro): "Contact sales" for the
// Enterprise plan, or the walkthrough wording when arriving from /tour.
export function ContactHeading() {
  const walkthrough = useWalkthroughTopic();
  return (
    <>
      <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
        {walkthrough ? 'Your services, your prices' : 'Enterprise plan'}
      </p>
      <h1 className="mt-1 text-3xl font-semibold text-foreground">
        {walkthrough ? 'Get a 15-minute walkthrough' : 'Contact sales'}
      </h1>
      <p className="mx-auto mt-2 max-w-xl text-muted-foreground">
        {walkthrough
          ? "Tell us a little about your home and we'll set up a time. If your price list is online, we can show DoveWatch with your own prices."
          : "Tell us about your locations and we'll follow up to build a plan that fits."}
      </p>
    </>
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
  const walkthrough = useWalkthroughTopic();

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
        ...(walkthrough ? { topic: 'walkthrough' } : {}),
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

  if (submitted && walkthrough) {
    return (
      <div className="mx-auto mt-8 max-w-md rounded-2xl border border-border bg-card p-6 text-center">
        <h2 className="text-lg font-semibold text-foreground">Walkthrough requested</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          We&apos;ll email you within one business day to pick a time.
        </p>
        <Link href="/tour" className="mt-3 inline-block text-sm text-primary hover:underline">
          Back to the tour
        </Link>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="mx-auto mt-8 max-w-md rounded-2xl border border-border bg-card p-6 text-center">
        <h2 className="text-lg font-semibold text-foreground">Request received</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          We&apos;ve received your request and will be in touch shortly.
        </p>
        <Link href="/pricing" className="mt-3 inline-block text-sm text-primary hover:underline">
          Back to pricing
        </Link>
      </div>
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
          key={walkthrough ? 'wt' : 'default'}
          id="locationCount"
          name="locationCount"
          type="number"
          min={1}
          required
          defaultValue={walkthrough ? 1 : undefined}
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
          key={walkthrough ? 'wt' : 'default'}
          id="message"
          name="message"
          rows={3}
          maxLength={4400}
          defaultValue={walkthrough ? WALKTHROUGH_MESSAGE : undefined}
        />
      </div>

      {error && (
        <div className="rounded-md bg-destructive-bg px-3 py-2 text-sm text-destructive">
          {error}
        </div>
      )}

      <Button type="submit" disabled={submitting} className="w-full disabled:opacity-60">
        {submitting ? 'Sending…' : walkthrough ? 'Request my walkthrough' : 'Send to sales'}
      </Button>
    </form>
  );
}
