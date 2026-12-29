import Link from 'next/link';
import { Logo } from './logo';
import { appLinks } from '@/lib/app-links';
import { TRADEMARK_OWNER } from '@/lib/seo';

// trademarkOwner is a prop only so tests can cover the owner line; the site
// always uses the TRADEMARK_OWNER default.
export function Footer({ trademarkOwner = TRADEMARK_OWNER }: { trademarkOwner?: string }) {
  const owner = trademarkOwner.trim();
  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex w-full max-w-5xl flex-col items-center justify-between gap-4 px-6 py-8 text-sm text-muted-foreground lg:flex-row">
        <Logo className="text-sm" />
        <nav aria-label="Footer" className="flex flex-wrap items-center justify-center gap-x-6">
          <Link href="/features" className="inline-block py-2 hover:text-foreground">
            Features
          </Link>
          <Link href="/why-dovewatch" className="inline-block py-2 hover:text-foreground">
            Why DoveWatch
          </Link>
          <Link href="/about" className="inline-block py-2 hover:text-foreground">
            About
          </Link>
          <Link href="/pricing" className="inline-block py-2 hover:text-foreground">
            Pricing
          </Link>
          <Link href="/contact" className="inline-block py-2 hover:text-foreground">
            Contact
          </Link>
          <a href={appLinks.vendorJoin} className="inline-block py-2 hover:text-foreground">
            For vendors
          </a>
        </nav>
        {/* ™ once on the site, here (ADR-12): never ® until the registration issues. */}
        <div className="flex flex-col items-center gap-1 text-center lg:items-end lg:text-right">
          <nav aria-label="Legal" className="flex gap-x-4 text-xs leading-5">
            <Link href="/your-data" className="inline-block py-3 hover:text-foreground">
              Your data
            </Link>
            <Link href="/security" className="inline-block py-3 hover:text-foreground">
              Security
            </Link>
            <Link href="/terms" className="inline-block py-3 hover:text-foreground">
              Terms
            </Link>
            <Link href="/privacy" className="inline-block py-3 hover:text-foreground">
              Privacy
            </Link>
          </nav>
          <span className="lg:whitespace-nowrap">&copy; {new Date().getFullYear()} DoveWatch™. All rights reserved.</span>
          {owner && <span className="text-xs">DoveWatch is a trademark of {owner}.</span>}
        </div>
      </div>
    </footer>
  );
}
