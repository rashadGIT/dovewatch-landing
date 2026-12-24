import type { Metadata } from 'next';
import { Section } from '@/components/ui/section';
import { ContactHeading, ContactSalesForm } from '@/components/contact-sales-form';

export const metadata: Metadata = {
  title: 'Contact',
  description:
    "Tell us about your locations and we'll help you build an Enterprise plan that fits your funeral home group.",
  alternates: { canonical: '/contact' },
};

// Same form + endpoint as app.dovewatch.com/contact-sales (see
// contact-sales-form.tsx / contact-sales-api.ts), embedded directly here
// instead of sending visitors to the app just to fill it out.
export default function ContactPage() {
  return (
    <Section className="text-center">
      <ContactHeading />
      <ContactSalesForm />
    </Section>
  );
}
