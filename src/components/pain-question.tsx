'use client';

import { useId, useState } from 'react';

// Local copy of the backend PainArea enum (same keys, labels and order as
// frontend/src/lib/pain-areas.ts) until it moves into shared-types.
export const PAIN_AREAS = [
  { value: 'paperwork', label: 'Paperwork and death certificates' },
  { value: 'price_list', label: 'Price lists and FTC rules' },
  { value: 'family_updates', label: 'Keeping families updated' },
  { value: 'staff_handoffs', label: 'Keeping staff on the same page' },
  { value: 'after_hours', label: 'Night and weekend calls' },
  { value: 'old_software', label: 'Old or costly software' },
  { value: 'other', label: 'Something else' },
] as const;

export type PainArea = (typeof PAIN_AREAS)[number]['value'];

export const MAX_PAIN_AREAS = 2;

interface PainQuestionProps {
  value: PainArea[];
  onChange: (next: PainArea[]) => void;
}

// Choices only: the contact form's message box takes any detail. The array
// keeps the order the boxes were ticked, so element 1 is the biggest pain.
export function PainQuestion({ value, onChange }: PainQuestionProps) {
  const id = useId();
  const hintId = `${id}-hint`;
  const statusId = `${id}-status`;
  const [capped, setCapped] = useState(false);
  const full = value.length >= MAX_PAIN_AREAS;

  function toggle(area: PainArea) {
    if (value.includes(area)) {
      setCapped(false);
      onChange(value.filter((v) => v !== area));
      return;
    }
    if (full) {
      setCapped(true);
      return;
    }
    onChange([...value, area]);
  }

  return (
    <fieldset className="space-y-2" aria-describedby={`${hintId} ${statusId}`}>
      <legend className="text-sm font-medium text-foreground">
        What&apos;s the hardest part of running your funeral home right now?
      </legend>
      <p id={hintId} className="text-xs text-muted-foreground">
        Optional. Pick up to 2.
      </p>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {PAIN_AREAS.map((area) => {
          const checked = value.includes(area.value);
          const blocked = full && !checked;
          return (
            <label
              key={area.value}
              className={`flex min-h-11 cursor-pointer items-center gap-3 rounded-md border px-3 py-2 text-sm ${
                checked ? 'border-primary bg-primary/5 text-foreground' : 'border-input text-foreground'
              } ${blocked ? 'cursor-not-allowed opacity-60' : ''}`}
            >
              <input
                type="checkbox"
                name="painAreas"
                value={area.value}
                checked={checked}
                aria-disabled={blocked ? 'true' : undefined}
                onChange={() => toggle(area.value)}
                className="h-4 w-4 shrink-0 accent-primary"
              />
              <span>{area.label}</span>
            </label>
          );
        })}
      </div>
      <p
        id={statusId}
        role="status"
        className={capped && full ? 'text-xs text-muted-foreground' : 'sr-only'}
      >
        {capped && full ? "You've picked 2. Untick one to change." : ''}
      </p>
      {value.includes('other') && (
        <p className="text-xs text-muted-foreground">
          Tell us about it in the message box below.
        </p>
      )}
    </fieldset>
  );
}
