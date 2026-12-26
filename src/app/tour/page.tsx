import type { Metadata } from 'next';
import { Section } from '@/components/ui/section';
import { TourPlayer } from '@/components/tour-player';
import { OG_BASE } from '@/lib/seo';

const TITLE = 'Take the 2-minute tour';
const DESCRIPTION =
  'See a case from the family’s online intake to a finished file in seven short steps, using a sample funeral home.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/tour' },
  openGraph: { ...OG_BASE, url: '/tour', title: TITLE, description: DESCRIPTION },
};

export default function TourPage() {
  return (
    <Section>
      <div className="mb-8 text-center">
        <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
          Product tour
        </p>
        <h1 className="mt-1 text-3xl font-semibold text-foreground">
          One case, from first click to finished
        </h1>
        <p className="mx-auto mt-2 max-w-xl text-muted-foreground">
          Seven short steps. Everything shown is a sample funeral home with made-up families.
        </p>
      </div>
      <TourPlayer />
    </Section>
  );
}
