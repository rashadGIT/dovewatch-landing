import { appLinks } from '@/lib/app-links';

// Takes the place of every trial ask when NEXT_PUBLIC_SIGNUPS_CLOSED is set.
export function SignupsClosedNotice({ className = '' }: { className?: string }) {
  return (
    <div data-testid="signups-closed" className={`mx-auto max-w-xl text-center ${className}`}>
      <p className="text-base font-semibold text-foreground">
        DoveWatch is no longer accepting new funeral homes.
      </p>
      <p className="mt-1 text-base text-foreground/80">
        Already a customer?{' '}
        <a
          href={appLinks.login}
          className="inline-flex min-h-11 items-center font-medium text-primary underline underline-offset-2 hover:no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          Sign in
        </a>
      </p>
    </div>
  );
}
