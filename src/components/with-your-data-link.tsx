import Link from 'next/link';
import { SEE_YOUR_DATA } from '@/lib/records-copy';

// Renders a shared records sentence, linking "Your data" where it says
// "(see Your data)". On /your-data itself, pass the section's anchor and its
// heading as the label.
export function WithYourDataLink({
  text,
  href = '/your-data',
  label = 'Your data',
}: {
  text: string;
  href?: string;
  label?: string;
}) {
  const [before, after] = text.split(SEE_YOUR_DATA);
  if (after === undefined) return <>{text}</>;
  return (
    <>
      {before}(see{' '}
      <Link href={href} className="font-medium text-primary underline underline-offset-2">
        {label}
      </Link>
      ){after}
    </>
  );
}
