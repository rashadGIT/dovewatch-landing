import { render, screen } from '@testing-library/react';
import FeaturesPage, { metadata } from '@/app/features/page';

describe('FeaturesPage', () => {
  it('describes the price list card without compliance claims', () => {
    const { container } = render(<FeaturesPage />);

    expect(screen.getByRole('heading', { name: 'General Price List, online' })).toBeInTheDocument();
    expect(screen.getByText(/published on your own price page/)).toBeInTheDocument();
    expect(screen.getByText(/dated and kept/)).toBeInTheDocument();
    expect(screen.getByText(/cash advance items get their own labels/)).toBeInTheDocument();
    expect(container.textContent).not.toMatch(/complian/i);
  });

  it('uses the revised metadata description', () => {
    expect(metadata.description).toMatch(/built around the FTC Funeral Rule/);
    expect(metadata.description).not.toMatch(/complian/i);
  });
});
