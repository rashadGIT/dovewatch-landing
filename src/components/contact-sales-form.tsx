'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input, Textarea } from '@/components/ui/input';
import { submitContactSales } from '@/lib/contact-sales-api';
import { COMPETITOR_PRODUCTS, type CompetitorProduct } from '@/lib/competitors';
import { trackEvent } from '@/lib/analytics';

// Mirrors frontend/src/app/contact-sales/page.tsx's fields and copy,
// submitting to the same backend endpoint directly — so a visitor fills
// this out here instead of being sent to the app just for a form.
export function ContactSalesForm() {
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [previousSoftware, setPreviousSoftware] = useState<CompetitorProduct | ''>('');

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);

    const data = new FormData(event.currentTarget);
    try {
      await submitContactSales({
        name: String(data.get('name') ?? ''),
        email: String(data.get('email') ?? ''),
        funeralHomeName: String(data.get('funeralHomeName') ?? ''),
        locationCount: Number(data.get('locationCount')),
        message: String(data.get('message') ?? '') || undefined,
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
      trackEvent('contact_sales_submit');
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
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
        <Input id="locationCount" name="locationCount" type="number" min={1} required />
      </div>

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
        <Textarea id="message" name="message" rows={3} />
      </div>

      {error && (
        <div className="rounded-md bg-destructive-bg px-3 py-2 text-sm text-destructive">
          {error}
        </div>
      )}

      <Button type="submit" disabled={submitting} className="w-full disabled:opacity-60">
        {submitting ? 'Sending…' : 'Send to sales'}
      </Button>
    </form>
  );
}
