import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/seo';

export const dynamic = 'force-static';

const ROUTES = ['', '/features', '/why-dovewatch', '/about', '/pricing', '/switching', '/tour', '/contact', '/privacy', '/security', '/terms'];

export default function sitemap(): MetadataRoute.Sitemap {
  return ROUTES.map((route) => ({
    url: `${SITE_URL}${route}`,
  }));
}
