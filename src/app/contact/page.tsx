import type { Metadata } from 'next';
import { Section } from '@/components/ui/section';
import { ContactHeading, ContactSalesForm } from '@/components/contact-sales-form';
import { signupsClosed } from '@/lib/signups';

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
  if (signupsClosed()) {
    return (
      <Section className="text-center">
        <h1 className="text-3xl font-semibold text-foreground">Contact</h1>
        <p className="mx-auto mt-4 max-w-xl text-base text-foreground/80">
          We&apos;re no longer taking on new funeral homes. Customers can email{' '}
          <a
            href="mailto:support@dovewatch.com"
            className="inline-flex min-h-11 items-center font-medium text-primary underline underline-offset-2 hover:no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            support@dovewatch.com
          </a>
          .
        </p>
      </Section>
    );
  }

  return (
    <Section className="text-center">
      <ContactHeading />
      <ContactSalesForm />
    </Section>
  );
}
