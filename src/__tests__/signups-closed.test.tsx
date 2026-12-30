// Law 29: NEXT_PUBLIC_SIGNUPS_CLOSED swaps every signup ask, on every surface.
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Header } from '@/components/header';
import { TrialCta } from '@/components/trial-cta';
import HomePage from '@/app/page';
import AboutPage from '@/app/about/page';
import FeaturesPage from '@/app/features/page';
import WhyDoveWatchPage from '@/app/why-dovewatch/page';
import PricingPage from '@/app/pricing/page';
import TourPage from '@/app/tour/page';
import SwitchingPage from '@/app/switching/page';
import { Footer } from '@/components/footer';
import ContactPage from '@/app/contact/page';
import { TOUR_STEPS } from '@/content/tour';
import { appLinks } from '@/lib/app-links';
import { resetPlansCache } from '@/lib/plans-api';
import { resetFoundingOfferCache } from '@/lib/founding-offer-api';

jest.mock('@/lib/analytics', () => ({ trackEvent: jest.fn() }));
jest.mock('next/navigation', () => ({ usePathname: jest.fn(() => '/') }));

const PLANS = [{ tier: 'starter', label: 'Starter', priceCents: 9900, seatLimit: 5, trialDays: 14 }];
const ORIGINAL = process.env.NEXT_PUBLIC_SIGNUPS_CLOSED;

const trialLinks = () => screen.queryAllByRole('link', { name: /free trial/i });

function expectNoSignupCopy(container: HTMLElement) {
  expect(trialLinks()).toHaveLength(0);
  expect(container.textContent).not.toMatch(/free trial|days free|\$\d|a month|walkthrough/i);
}

beforeEach(() => {
  resetPlansCache();
  resetFoundingOfferCache();
  global.fetch = jest.fn().mockResolvedValue({ ok: true, json: async () => PLANS } as Response);
});

afterAll(() => {
  if (ORIGINAL === undefined) delete process.env.NEXT_PUBLIC_SIGNUPS_CLOSED;
  else process.env.NEXT_PUBLIC_SIGNUPS_CLOSED = ORIGINAL;
});

describe('signups closed', () => {
  beforeEach(() => {
    process.env.NEXT_PUBLIC_SIGNUPS_CLOSED = 'true';
  });

  it('removes both header trial buttons and keeps one Sign In', async () => {
    const user = userEvent.setup();
    render(<Header />);
    await user.click(screen.getByRole('button', { name: 'Menu' }));

    expect(screen.getByRole('navigation', { name: 'Mobile' })).toBeInTheDocument();
    expect(trialLinks()).toHaveLength(0);
    expect(screen.getAllByRole('link', { name: /sign in/i })).toHaveLength(1);
  });

  it.each([
    ['home', HomePage, 1],
    ['about', AboutPage, 1],
    ['features', FeaturesPage, 1],
    ['why DoveWatch', WhyDoveWatchPage, 1],
    ['pricing', PricingPage, 1],
  ])('replaces every trial ask on the %s page', (_name, Page, notices) => {
    const { container } = render(<Page />);

    const blocks = screen.getAllByTestId('signups-closed');
    expect(blocks).toHaveLength(notices);
    for (const block of blocks) {
      expect(block).toHaveTextContent(
        'DoveWatch is no longer accepting new funeral homes.Already a customer? Sign in',
      );
    }
    const links = screen.getAllByRole('link', { name: 'Sign in' });
    expect(links).toHaveLength(notices);
    expect(links[0]).toHaveAttribute('href', appLinks.login);
    expect(links[0]!.className).toMatch(/min-h-11/);
    expect(trialLinks()).toHaveLength(0);
    expect(screen.queryByTestId('founding-offer')).not.toBeInTheDocument();
    // Nothing left to fetch a price for.
    expect(container.textContent).not.toMatch(/days free|\$\d+ a month/i);
  });

  it('does not fetch plans for the trial ask', () => {
    render(<TrialCta placement="hero" />);
    expect(global.fetch).not.toHaveBeenCalled();
  });

  it('drops the end-of-page trial pitch on home', () => {
    render(<HomePage />);
    expect(screen.queryByRole('heading', { name: 'Ready when you are.' })).not.toBeInTheDocument();
  });

  it('pricing has no cards, trial note or second sign-in line', () => {
    const { container } = render(<PricingPage />);
    expectNoSignupCopy(container);
    expect(screen.getByRole('heading', { level: 1, name: 'Pricing' })).toBeInTheDocument();
    expect(screen.getByText('Plans for existing customers are managed in Settings.')).toBeInTheDocument();
    expect(container.textContent).not.toContain('Sized around');
    expect(screen.queryByText('Enterprise')).not.toBeInTheDocument();
    expect(screen.queryByText(/Already have an account/)).not.toBeInTheDocument();
  });

  it('swaps the call to action at the end of the tour', async () => {
    const user = userEvent.setup();
    const { container } = render(<TourPage />);
    expect(screen.queryByRole('link', { name: /walkthrough/i })).not.toBeInTheDocument();

    await user.click(
      screen.getByRole('button', { name: `Go to step ${TOUR_STEPS.length}: ${TOUR_STEPS.at(-1)!.title}` }),
    );
    await user.click(screen.getByRole('button', { name: 'Finish' }));

    expect(screen.getByTestId('signups-closed')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: "That's the tour" })).toHaveFocus();
    expectNoSignupCopy(container);
  });

  it('replaces the whole switching page with the closed notice', () => {
    const { container } = render(<SwitchingPage />);

    expect(screen.getByRole('heading', { level: 1, name: 'Switching to DoveWatch' })).toBeInTheDocument();
    expect(screen.getByTestId('signups-closed')).toBeInTheDocument();
    expect(screen.queryByTestId('switching-included')).not.toBeInTheDocument();
    expect(screen.queryByTestId('switching-request')).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /your move/i })).not.toBeInTheDocument();
    expectNoSignupCopy(container);
  });

  it.each([
    ['footer', Footer],
    ['pricing page', PricingPage],
    ['Why page', WhyDoveWatchPage],
  ])('hides the link to the switching page in the %s', (_name, Component) => {
    const { container } = render(<Component />);
    expect(container.querySelector('a[href="/switching"]')).toBeNull();
  });

  it('keeps the closed contact page for the switching topic', () => {
    window.history.pushState({}, '', '/contact?topic=switching');
    const { container } = render(<ContactPage />);
    window.history.pushState({}, '', '/');

    expect(container.querySelector('form')).toBeNull();
    expect(screen.getByRole('heading', { level: 1, name: 'Contact' })).toBeInTheDocument();
    expect(container.textContent).not.toContain('your move');
  });

  it('replaces the contact form with the closed line and a support address', () => {
    const { container } = render(<ContactPage />);

    expect(container.querySelector('form')).toBeNull();
    expect(container.textContent).toContain(
      "We're no longer taking on new funeral homes. Customers can email support@dovewatch.com.",
    );
    const mail = screen.getByRole('link', { name: 'support@dovewatch.com' });
    expect(mail).toHaveAttribute('href', 'mailto:support@dovewatch.com');
    expect(mail.className).toMatch(/min-h-11/);
  });
});

describe('signups open (flag unset)', () => {
  beforeEach(() => {
    delete process.env.NEXT_PUBLIC_SIGNUPS_CLOSED;
  });

  it.each([
    ['header', Header],
    ['home', HomePage],
    ['pricing', PricingPage],
  ])('keeps the trial asks on the %s', async (_name, Component) => {
    render(<Component />);
    expect((await screen.findAllByRole('link', { name: /free trial/i })).length).toBeGreaterThan(0);
    expect(screen.queryByTestId('signups-closed')).not.toBeInTheDocument();
  });

  it('keeps one Sign In in the header', () => {
    render(<Header />);
    expect(screen.getAllByRole('link', { name: /sign in/i })).toHaveLength(1);
  });

  it('keeps the contact form and the tour walkthrough link', () => {
    const contact = render(<ContactPage />);
    expect(contact.container.querySelector('form')).not.toBeNull();
    contact.unmount();
    render(<TourPage />);
    expect(screen.getByRole('link', { name: /walkthrough/i })).toBeInTheDocument();
  });
});
