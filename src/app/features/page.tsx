import type { Metadata } from 'next';
import {
  ClipboardList,
  FolderKanban,
  ListChecks,
  PenLine,
  ShieldCheck,
  HeartHandshake,
  Medal,
} from 'lucide-react';
import { Section } from '@/components/ui/section';
import { Card } from '@/components/ui/card';
import { TrialCta } from '@/components/trial-cta';
import { NotYet } from '@/components/not-yet';

export const metadata: Metadata = {
  title: 'Features',
  description:
    "Checklists that won't let a case close half-done, veteran steps, case management, intake, e-signatures, a General Price List built around the FTC Funeral Rule, and grief follow-ups.",
  alternates: { canonical: '/features' },
};

// The checklist comes first; everything else supports it (docs/13 §7).
const features = [
  {
    icon: ListChecks,
    title: 'Required-step checklists',
    body: "Each service type has its own checklist. A case can't be closed with a required step still open. Only a funeral director can sign one off, with a written reason kept on the case.",
  },
  {
    icon: Medal,
    title: 'Veteran steps',
    body: 'Mark a case as a veteran and the VA steps are added to its checklist automatically.',
  },
  {
    icon: FolderKanban,
    title: 'Case management',
    body: 'One shared timeline per case: tasks, deadlines, contacts, and status, visible to every staff member assigned.',
  },
  {
    icon: ClipboardList,
    title: 'Digital intake',
    body: 'A guided, mobile-friendly intake form families complete on their own time — no more handwritten packets to re-key.',
  },
  {
    icon: PenLine,
    title: 'E-signatures',
    body: 'Families sign authorizations and disclosures electronically, with a full audit trail attached to the case.',
  },
  {
    icon: ShieldCheck,
    title: 'General Price List, online',
    body: 'Built from your price list, published on your own price page, and organized around the FTC Funeral Rule. Every published version is dated and kept, and your basic services fee and cash advance items get their own labels.',
  },
  {
    icon: HeartHandshake,
    title: 'Grief follow-ups',
    body: 'Automatic 1-week, 1-month, 6-month, and 1-year check-in emails, scheduled the moment a case closes.',
  },
];

export default function FeaturesPage() {
  return (
    <Section>
      <h1 className="text-3xl font-semibold text-foreground">What DoveWatch does</h1>
      <p className="mt-2 max-w-2xl text-muted-foreground">
        It starts with the checklist. Everything else supports it.
      </p>
      <div className="mt-10 grid gap-4 sm:grid-cols-2">
        {features.map((feature, index) => (
          <Card
            key={feature.title}
            // An odd card count would leave the last one alone at half width.
            className={`transition-shadow hover:shadow-md ${
              index === features.length - 1 && features.length % 2 === 1 ? 'sm:col-span-2' : ''
            }`}
          >
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <feature.icon className="h-5 w-5" aria-hidden="true" />
            </span>
            <h2 className="mt-3 text-lg font-semibold text-foreground">{feature.title}</h2>
            <p className="mt-2 text-sm text-muted-foreground">{feature.body}</p>
          </Card>
        ))}
      </div>
      <NotYet className="mt-12 border-t border-border pt-12" />
      <div className="mt-12">
        <TrialCta placement="features" />
      </div>
    </Section>
  );
}
