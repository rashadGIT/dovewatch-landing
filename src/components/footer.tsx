import Link from 'next/link';
import { Logo } from './logo';
import { appLinks } from '@/lib/app-links';

export function Footer() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex w-full max-w-5xl flex-col items-center justify-between gap-4 px-6 py-8 text-sm text-muted-foreground lg:flex-row">
        <Logo className="text-sm" />
        <nav className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
          <Link href="/features" className="hover:text-foreground">
            Features
          </Link>
          <Link href="/why-dovewatch" className="hover:text-foreground">
            Why DoveWatch
          </Link>
          <Link href="/pricing" className="hover:text-foreground">
            Pricing
          </Link>
          <Link href="/contact" className="hover:text-foreground">
            Contact
          </Link>
          <a href={appLinks.vendorJoin} className="hover:text-foreground">
            For vendors
          </a>
          <Link href="/security" className="hover:text-foreground">
            Security
          </Link>
          <Link href="/terms" className="hover:text-foreground">
            Terms
          </Link>
          <Link href="/privacy" className="hover:text-foreground">
            Privacy
          </Link>
        </nav>
        <span>&copy; {new Date().getFullYear()} DoveWatch. All rights reserved.</span>
      </div>
    </footer>
  );
}
