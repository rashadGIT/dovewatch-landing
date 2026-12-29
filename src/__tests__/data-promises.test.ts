import * as promises from '@/lib/data-promises';

// Law 29: each value is a public promise. A failure here means the Terms, the
// Privacy Policy and the shutdown runbook have to change with it.
describe('data promises', () => {
  it.each([
    ['CLOSING_NOTICE_DAYS', 90],
    ['READ_ONLY_MONTHS', 12],
    ['DELETE_WITHIN_DAYS', 30],
    ['BACKUP_ERASE_DAYS', 35],
    // infrastructure/lib/custody.ts:113-119, CUSTODY_AUDIT_RETENTION.production.
    ['CUSTODY_LOG_RETENTION_YEARS', 10],
    ['STEWARD_NAMED', false],
    ['RESERVE_FUNDED', false],
    ['CUSTODY_DELETION_CONFIRMED', false],
  ] as const)('%s is %s', (name, value) => {
    expect(promises[name]).toBe(value);
  });

  it('reminds at 60, 30 and 7 days', () => {
    expect(promises.REMINDER_DAYS).toEqual([60, 30, 7]);
  });

  it('says the Terms control', () => {
    expect(promises.TERMS_CONTROL).toBe(
      'This is a summary. The full promise is in our Terms, and the Terms control.',
    );
  });
});
