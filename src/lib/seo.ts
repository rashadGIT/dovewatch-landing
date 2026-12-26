import type { Metadata } from 'next';

// Shared SEO values. They live here, not in layout.tsx, because Next only
// allows its own named exports (metadata, viewport, …) from layout and page
// files.
export const SITE_URL = 'https://dovewatch.com';

// Legal entity that owns the DoveWatch trademark (ADR-12). Empty until the
// owner confirms the exact entity name; while empty the footer shows only
// "DoveWatch™" and skips the "DoveWatch is a trademark of …" line. Use ™ only,
// never ®, until the USPTO registration certificate issues.
export const TRADEMARK_OWNER: string = '';

export const SITE_TITLE = 'DoveWatch — Never miss a step in a service again';

export const SITE_DESCRIPTION =
  "Never miss a step in a service again. DoveWatch keeps a checklist for every case that won't let it close half-done. Built for independent funeral homes.";

// A page's `openGraph` replaces the layout's whole field rather than merging
// into it, so a page that sets its own must spread this in to keep the image.
export const OG_BASE = {
  type: 'website',
  siteName: 'DoveWatch',
  locale: 'en_US',
  images: [{ url: '/opengraph-image.png', width: 1200, height: 630 }],
} satisfies NonNullable<Metadata['openGraph']>;
