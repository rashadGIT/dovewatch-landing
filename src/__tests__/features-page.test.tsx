import { render, screen } from '@testing-library/react';
import FeaturesPage, { metadata } from '@/app/features/page';
import { resetPlansCache } from '@/lib/plans-api';
import { NOT_YET_HEADING } from '@/components/not-yet';

describe('FeaturesPage', () => {
  beforeEach(() => {
    resetPlansCache();
    global.fetch = jest.fn().mockResolvedValue({ ok: true, json: async () => [{ tier: 'starter', label: 'Starter', priceCents: 9900, seatLimit: 5 }] } as Response);
  });

  it('describes the price list card without compliance claims', () => {
    const { container } = render(<FeaturesPage />);

    expect(screen.getByRole('heading', { name: 'General Price List, online' })).toBeInTheDocument();
    expect(screen.getByText(/published on your own price page/)).toBeInTheDocument();
    expect(screen.getByText(/dated and kept/)).toBeInTheDocument();
    expect(screen.getByText(/cash advance items get their own labels/)).toBeInTheDocument();
    expect(container.textContent).not.toMatch(/complian/i);
  });

  it('starts with the checklist, then veteran steps, and still lists grief follow-ups', () => {
    render(<FeaturesPage />);

    expect(
      screen.getByRole('heading', { level: 1, name: 'What DoveWatch does' }),
    ).toBeInTheDocument();
    // The cards only: the "not yet" section below them has its own heading.
    const cardHeadings = screen
      .getAllByRole('heading', { level: 2 })
      .map((h) => h.textContent)
      .filter((text) => text !== NOT_YET_HEADING);
    expect(cardHeadings.slice(0, 2)).toEqual(['Required-step checklists', 'Veteran steps']);
    expect(cardHeadings.at(-1)).toBe('Grief follow-ups');
  });

  it('closes with the trial and walkthrough buttons', async () => {
    render(<FeaturesPage />);

    expect(screen.getByRole('link', { name: 'Start your free trial' })).toHaveAttribute(
      'href',
      'https://app.dovewatch.com/signup/plan',
    );
    expect(screen.getByRole('link', { name: 'Get a 15-minute walkthrough' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'See Pricing' })).not.toBeInTheDocument();
    await screen.findByTestId('starting-price');
  });

  it('uses the revised metadata description', () => {
    expect(metadata.description).toMatch(/^Checklists that won't let a case close half-done/);
    expect(metadata.description).toMatch(/built around the FTC Funeral Rule/);
    expect(metadata.description).not.toMatch(/complian/i);
  });
});
