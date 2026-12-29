// Law 29: the numbers and switches behind /your-data, the Terms "closing" section
// and the Privacy retention edit. Each one is a public promise, pinned by
// src/__tests__/data-promises.test.ts. Change a value only together with the
// Terms, the Privacy Policy and the shutdown runbook (docs repo, docs/ops).

/** Notice before accounts become view-only. */
export const CLOSING_NOTICE_DAYS = 90;
/** How long accounts stay view-only after the Closing Date. */
export const READ_ONLY_MONTHS = 12;
/** Days before access ends on which reminders go out. */
export const REMINDER_DAYS = [60, 30, 7] as const;
/** Records are deleted within this many days after access ends. */
export const DELETE_WITHIN_DAYS = 30;
/** Backup copies are erased within this many days after deletion. */
export const BACKUP_ERASE_DAYS = 35;
/**
 * Custody audit log Object Lock retention (COMPLIANCE) in production. The source
 * is CUSTODY_AUDIT_RETENTION.production in the infrastructure repo,
 * infrastructure/lib/custody.ts:113-119.
 */
export const CUSTODY_LOG_RETENTION_YEARS = 10;

/** Set only once a steward is named and recorded (shutdown runbook). */
export const STEWARD_NAMED: boolean = false;
/** Set only once the full wind-down reserve is held (shutdown runbook). */
export const RESERVE_FUNDED: boolean = false;
/** HELD for counsel question 8: may we say the custody log "is then deleted"? */
export const CUSTODY_DELETION_CONFIRMED: boolean = false;

/** The day the /your-data page was last changed. */
export const YOUR_DATA_UPDATED = 'December 28, 2026';

// TODO(#56): import TERMS_CONTROL from the ownership-change work once #56 is merged.
export const TERMS_CONTROL = 'This is a summary. The full promise is in our Terms, and the Terms control.';
