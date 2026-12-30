'use client';

import { useEffect, useRef, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { trackEvent } from '@/lib/analytics';
import { SWITCHING_REQUEST } from '@/lib/switching-copy';

const TEXT = SWITCHING_REQUEST.paragraphs.join('\n\n');
// Mail clients expect CRLF line breaks in a mailto body.
const MAILTO = `mailto:?subject=${encodeURIComponent(SWITCHING_REQUEST.emailSubject)}&body=${encodeURIComponent(
  TEXT.replace(/\n/g, '\r\n'),
)}`;

// The request a home sends its current provider: selectable text, a copy
// button and a mailto to send it to themselves.
export function CopyRequest() {
  const [status, setStatus] = useState<'idle' | 'copied' | 'failed'>('idle');
  // Keys the announcement, so a repeat press within 3 s is read out again.
  const [presses, setPresses] = useState(0);
  const textRef = useRef<HTMLDivElement>(null);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  async function copy() {
    window.clearTimeout(timer.current);
    try {
      await navigator.clipboard.writeText(TEXT);
      setStatus('copied');
      setPresses((n) => n + 1);
      timer.current = window.setTimeout(() => setStatus('idle'), 3000);
      trackEvent('switching_request_copy');
    } catch {
      // Select the text so the keyboard shortcut finishes the job.
      if (textRef.current) window.getSelection()?.selectAllChildren(textRef.current);
      setStatus('failed');
      setPresses((n) => n + 1);
      trackEvent('switching_request_copy_failed');
    }
  }

  const copied = status === 'copied';
  const Icon = copied ? Check : Copy;

  return (
    <>
      <p className="mt-3 text-base text-foreground/80">{SWITCHING_REQUEST.hint}</p>
      <div
        ref={textRef}
        data-testid="switching-request-text"
        className="mt-3 space-y-3 break-words rounded-lg bg-secondary/60 p-4 text-base text-foreground/80"
      >
        {SWITCHING_REQUEST.paragraphs.map((paragraph) => (
          <p key={paragraph} className="whitespace-pre-line">
            {paragraph}
          </p>
        ))}
      </div>
      <div className="mt-4 flex flex-col items-stretch gap-2 sm:flex-row sm:items-center sm:gap-4">
        <Button type="button" onClick={copy} className="min-h-11 w-full sm:w-auto sm:min-w-44">
          <Icon className="h-4 w-4" aria-hidden="true" />
          {copied ? SWITCHING_REQUEST.copied : SWITCHING_REQUEST.copy}
        </Button>
        <div className="flex flex-wrap items-center justify-center gap-x-2">
          <a
            href={MAILTO}
            className="inline-flex min-h-11 items-center text-base font-medium text-primary underline underline-offset-2 hover:no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            {SWITCHING_REQUEST.email}
          </a>
          <span className="text-sm text-muted-foreground">{SWITCHING_REQUEST.emailNote}</span>
        </div>
      </div>
      {/* Always mounted, so screen readers hear the change. The button shows
          "Copied" itself; only the failure needs to be seen here. */}
      <p
        aria-live="polite"
        className={status === 'failed' ? 'mt-2 text-sm font-medium text-foreground' : 'sr-only'}
      >
        {status !== 'idle' && (
          <span key={presses}>{copied ? SWITCHING_REQUEST.copied : SWITCHING_REQUEST.copyFailed}</span>
        )}
      </p>
    </>
  );
}
