'use client';

import { useId, useRef } from 'react';

// Local copy of the backend ContactRole / DecisionPath enums (same keys,
// labels and order as frontend/src/lib/discovery/fit.ts) until they move
// into shared-types.
export const CONTACT_ROLES = [
  { value: 'owner', label: 'Owner' },
  { value: 'director_manager', label: 'Funeral director or manager' },
  { value: 'family_member', label: 'Family member in the business' },
  { value: 'office_staff', label: 'Office or admin staff' },
  { value: 'other', label: 'Other' },
] as const;

export const DECISION_PATHS = [
  { value: 'self', label: 'I do' },
  { value: 'with_owner', label: 'I decide with the owner or a partner' },
  { value: 'researching', label: "I'm researching for the owner" },
  { value: 'not_sure', label: 'Not sure yet' },
] as const;

export type ContactRole = (typeof CONTACT_ROLES)[number]['value'];
export type DecisionPath = (typeof DECISION_PATHS)[number]['value'];

const REVEAL = 'animate-reveal motion-reduce:animate-none';

interface FitQuestionsProps {
  role: ContactRole | '';
  decisionPath: DecisionPath | '';
  onRoleChange: (next: ContactRole | '') => void;
  onDecisionPathChange: (next: DecisionPath | '') => void;
}

// Optional role select; a non-owner role reveals an optional who-decides
// radio group. It's a div role="group" rather than a fieldset because a
// legend must be the fieldset's first child, which rules out the flex row
// that puts Clear beside the label. Revealing never moves focus, so a
// screen-reader user stays on the select. Clear unmounts itself, so it hands
// focus to the first radio instead of dropping it to the page.
export function FitQuestions({
  role,
  decisionPath,
  onRoleChange,
  onDecisionPathChange,
}: FitQuestionsProps) {
  const id = useId();
  const firstRadio = useRef<HTMLInputElement>(null);
  const showDecision = role !== '' && role !== 'owner';

  function changeRole(next: ContactRole | '') {
    onRoleChange(next);
    if (next === '' || next === 'owner') onDecisionPathChange('');
  }

  return (
    <>
      <div className="space-y-1.5">
        <label htmlFor="contactRole" className="text-sm font-medium text-foreground">
          What&apos;s your role? (optional)
        </label>
        <select
          id="contactRole"
          name="contactRole"
          value={role}
          onChange={(e) => changeRole(e.target.value as ContactRole | '')}
          className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <option value="">Choose one</option>
          {CONTACT_ROLES.map((r) => (
            <option key={r.value} value={r.value}>
              {r.label}
            </option>
          ))}
        </select>
      </div>

      {showDecision && (
        <div role="group" aria-labelledby={`${id}-legend`} className={`space-y-2 ${REVEAL}`}>
          <div className="flex items-center justify-between gap-2">
            <span id={`${id}-legend`} className="text-sm font-medium text-foreground">
              Who makes the final call? (optional)
            </span>
            {decisionPath && (
              <button
                type="button"
                aria-label="Clear who makes the final call"
                onClick={() => {
                  onDecisionPathChange('');
                  firstRadio.current?.focus();
                }}
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-md px-2 text-sm text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Clear
              </button>
            )}
          </div>
          <div className="grid grid-cols-1 gap-2">
            {DECISION_PATHS.map((d, i) => {
              const checked = decisionPath === d.value;
              return (
                <label
                  key={d.value}
                  className={`flex min-h-11 cursor-pointer items-center gap-3 rounded-md border px-3 py-2 text-sm text-foreground ${
                    checked ? 'border-primary bg-primary/5' : 'border-input'
                  }`}
                >
                  <input
                    ref={i === 0 ? firstRadio : undefined}
                    type="radio"
                    name={`${id}-decisionPath`}
                    value={d.value}
                    checked={checked}
                    onChange={() => onDecisionPathChange(d.value)}
                    className="h-4 w-4 shrink-0 accent-primary"
                  />
                  <span>{d.label}</span>
                </label>
              );
            })}
          </div>
        </div>
      )}
    </>
  );
}
