import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Header } from '@/components/header';
import { appLinks } from '@/lib/app-links';

jest.mock('next/navigation', () => ({
  usePathname: jest.fn(() => '/'),
}));

describe('Header', () => {
  it('links Sign In to the real app, with no competing Get Started CTA', () => {
    render(<Header />);

    const signIn = screen.getByRole('link', { name: 'Sign In' });
    expect(signIn).toHaveAttribute('href', appLinks.login);
    expect(signIn).not.toHaveAttribute('target');
    expect(screen.queryByRole('link', { name: 'Get Started' })).not.toBeInTheDocument();
  });

  // QA #1 — the menu scrolled away with the page.
  it('stays pinned to the top of the viewport while scrolling', () => {
    const { container } = render(<Header />);
    const header = container.querySelector('header');
    expect(header?.className).toMatch(/\bsticky\b/);
    expect(header?.className).toMatch(/\btop-0\b/);
    expect(header?.className).toMatch(/\bz-40\b/);
  });

  it('renders nav links to every page', () => {
    render(<Header />);

    expect(screen.getByRole('link', { name: 'Features' })).toHaveAttribute('href', '/features');
    expect(screen.getByRole('link', { name: 'Why DoveWatch' })).toHaveAttribute(
      'href',
      '/why-dovewatch',
    );
    expect(screen.getByRole('link', { name: 'Pricing' })).toHaveAttribute('href', '/pricing');
    expect(screen.getByRole('link', { name: 'Tour' })).toHaveAttribute('href', '/tour');
    expect(screen.getByRole('link', { name: 'Contact' })).toHaveAttribute('href', '/contact');
  });

  it('marks the current page as active in the nav', () => {
    (jest.requireMock('next/navigation') as { usePathname: jest.Mock }).usePathname.mockReturnValue(
      '/pricing',
    );
    render(<Header />);

    expect(screen.getByRole('link', { name: 'Pricing' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: 'Features' })).not.toHaveAttribute('aria-current');
  });

  // Phones had no nav at all: the desktop links are hidden below 640px.
  describe('phone menu', () => {
    it('is closed at first, with no second copy of the links in the page', () => {
      render(<Header />);

      const button = screen.getByRole('button', { name: 'Menu' });
      expect(button).toHaveAttribute('aria-expanded', 'false');
      expect(screen.queryByRole('navigation', { name: 'Mobile' })).not.toBeInTheDocument();
      expect(screen.getAllByRole('link', { name: 'Features' })).toHaveLength(1);
    });

    it('opens to show every page and closes when a link is chosen', async () => {
      const user = userEvent.setup();
      render(<Header />);

      await user.click(screen.getByRole('button', { name: 'Menu' }));

      const button = screen.getByRole('button', { name: 'Menu' });
      expect(button).toHaveAttribute('aria-expanded', 'true');
      expect(button).toHaveAttribute('aria-controls', 'mobile-nav');
      const mobileNav = screen.getByRole('navigation', { name: 'Mobile' });
      expect(mobileNav).toHaveAttribute('id', 'mobile-nav');
      for (const name of ['Features', 'Why DoveWatch', 'Pricing', 'Tour', 'Contact']) {
        expect(within(mobileNav).getByRole('link', { name })).toBeInTheDocument();
      }

      await user.click(within(mobileNav).getByRole('link', { name: 'Why DoveWatch' }));
      expect(screen.queryByRole('navigation', { name: 'Mobile' })).not.toBeInTheDocument();
    });

    it('closes when the page changes some other way, such as the back button', async () => {
      const user = userEvent.setup();
      const navigation = jest.requireMock('next/navigation') as { usePathname: jest.Mock };
      navigation.usePathname.mockReturnValue('/');
      const { rerender } = render(<Header />);

      await user.click(screen.getByRole('button', { name: 'Menu' }));
      expect(screen.getByRole('navigation', { name: 'Mobile' })).toBeInTheDocument();

      navigation.usePathname.mockReturnValue('/pricing');
      rerender(<Header />);
      expect(screen.queryByRole('navigation', { name: 'Mobile' })).not.toBeInTheDocument();
    });

    it('closes on a tap outside the header', async () => {
      const user = userEvent.setup();
      render(
        <>
          <Header />
          <p>Page content</p>
        </>,
      );

      await user.click(screen.getByRole('button', { name: 'Menu' }));
      await user.click(screen.getByText('Page content'));
      expect(screen.queryByRole('navigation', { name: 'Mobile' })).not.toBeInTheDocument();
    });

    it('closes on Escape and puts focus back on the menu button', async () => {
      const user = userEvent.setup();
      render(<Header />);

      await user.click(screen.getByRole('button', { name: 'Menu' }));
      await user.keyboard('{Escape}');

      expect(screen.queryByRole('navigation', { name: 'Mobile' })).not.toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Menu' })).toHaveFocus();
    });
  });
});
