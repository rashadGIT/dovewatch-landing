import type { Metadata } from 'next';
import { YourData } from '@/components/your-data';
import { OG_BASE } from '@/lib/seo';

const TITLE = 'Your records, start to finish';
const DESCRIPTION =
  'How your funeral home keeps its records if you cancel, delete your account, or DoveWatch closes.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/your-data' },
  openGraph: { ...OG_BASE, url: '/your-data', title: TITLE, description: DESCRIPTION },
};

export default function YourDataPage() {
  return <YourData />;
}
