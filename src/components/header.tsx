'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import { Logo } from './logo';
import { ButtonLink } from './ui/button';
import { appLinks } from '@/lib/app-links';
import { trackEvent } from '@/lib/analytics';
import { signupsClosed } from '@/lib/signups';

const navLinks = [
  { href: '/features', label: 'Features' },
  { href: '/why-dovewatch', label: 'Why DoveWatch' },
  { href: '/pricing', label: 'Pricing' },
  { href: '/tour', label: 'Tour' },
  { href: '/contact', label: 'Contact' },
];

const MOBILE_NAV_ID = 'mobile-nav';

export function Header() {
  const pathname = usePathname();
  const closed = signupsClosed();
  // The menu remembers the page it was opened on, so any navigation (logo,
  // back button, a link elsewhere) closes it without a state-setting effect.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const menuOpen = openOn !== null && openOn === pathname;
  const closeMenu = () => setOpenOn(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const headerRef = useRef<HTMLElement>(null);

  // While open: Escape closes it and hands focus back to the button, and a
  // tap outside the header closes it.
  useEffect(() => {
    if (!menuOpen) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpenOn(null);
        menuButtonRef.current?.focus();
      }
    }
    function onPointerDown(event: PointerEvent) {
      if (!headerRef.current?.contains(event.target as Node)) setOpenOn(null);
    }
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('pointerdown', onPointerDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('pointerdown', onPointerDown);
    };
  }, [menuOpen]);

  return (
    <header ref={headerRef} className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur-sm">
      <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-4 px-6 py-4">
        <Link href="/" onClick={closeMenu}>
          <Logo />
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-6 text-sm md:flex">
          {navLinks.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isActive ? 'page' : undefined}
                className={`whitespace-nowrap ${
                  isActive
                    ? 'font-medium text-foreground'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>
        <div className="flex items-center gap-2">
          {!closed && (
            <ButtonLink
              href={appLinks.trial}
              className="min-h-11 max-lg:hidden"
              onClick={() => trackEvent('trial_start_click', { placement: 'header' })}
            >
              Start free trial
            </ButtonLink>
          )}
          <ButtonLink
            href={appLinks.login}
            variant="outline"
            external
            className="min-h-11"
            onClick={() => trackEvent('sign_in_click')}
          >
            Sign In
          </ButtonLink>
          <button
            ref={menuButtonRef}
            type="button"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-md border border-border text-foreground hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary md:hidden"
            aria-label="Menu"
            aria-expanded={menuOpen}
            aria-controls={MOBILE_NAV_ID}
            onClick={() => setOpenOn(menuOpen ? null : pathname)}
          >
            {menuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
      {/* Rendered only while open, so there is never a second, hidden copy of
          the links for screen readers or tests to trip over. */}
      {menuOpen && (
        <nav
          id={MOBILE_NAV_ID}
          aria-label="Mobile"
          className="border-t border-border px-6 pb-4 pt-2 md:hidden"
        >
          <ul className="flex flex-col">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    aria-current={isActive ? 'page' : undefined}
                    onClick={closeMenu}
                    className={`block rounded-md px-3 py-3 text-base text-foreground ${
                      isActive ? 'bg-secondary font-medium' : 'hover:bg-secondary'
                    }`}
                  >
                    {link.label}
                  </Link>
                </li>
              );
            })}
          </ul>
          {!closed && (
            <ButtonLink
              href={appLinks.trial}
              className="mt-3 min-h-11 w-full"
              onClick={() => trackEvent('trial_start_click', { placement: 'mobile_menu' })}
            >
              Start your free trial
            </ButtonLink>
          )}
        </nav>
      )}
    </header>
  );
}
