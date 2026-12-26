import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { trackEvent } from '@/lib/analytics';
import { ContactSalesForm } from '@/components/contact-sales-form';
import { PAIN_AREAS } from '@/components/pain-question';

jest.mock('@/lib/analytics', () => ({ trackEvent: jest.fn() }));

// Copied from the backend PainArea enum (backend pain-areas); keep in step.
const BACKEND_PAIN_KEYS = [
  'paperwork',
  'price_list',
  'family_updates',
  'staff_handoffs',
  'after_hours',
  'old_software',
  'other',
];

describe('pain question parity', () => {
  it('matches the backend keys and order', () => {
    expect(PAIN_AREAS.map((a) => a.value)).toEqual(BACKEND_PAIN_KEYS);
  });
});

describe('PainQuestion in the contact form', () => {
  beforeEach(() => (trackEvent as jest.Mock).mockClear());

  async function fill(user: ReturnType<typeof userEvent.setup>) {
    await user.type(screen.getByLabelText('Your name'), 'Jane Doe');
    await user.type(screen.getByLabelText('Work email'), 'jane@example.com');
    await user.type(screen.getByLabelText('Funeral home name'), 'Doe Funeral Home');
    await user.type(screen.getByLabelText('Number of locations'), '2');
  }

  it('renders an accessible optional group after locations', () => {
    render(<ContactSalesForm />);
    const group = screen.getByRole('group', {
      name: "What's the hardest part of running your funeral home right now?",
    });
    expect(group).toBeInTheDocument();
    expect(screen.getByText('Optional. Pick up to 2.')).toBeInTheDocument();
    expect(screen.getAllByRole('checkbox')).toHaveLength(7);
    const locations = screen.getByLabelText('Number of locations');
    expect(locations.compareDocumentPosition(group) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('omits painAreas when nothing is picked', async () => {
    const fetchMock = jest.fn().mockResolvedValue({ ok: true });
    global.fetch = fetchMock;
    const user = userEvent.setup();
    render(<ContactSalesForm />);
    await fill(user);
    await user.click(screen.getByRole('button', { name: 'Send to sales' }));
    await waitFor(() => screen.getByText('Request received'));
    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).not.toHaveProperty('painAreas');
    expect(trackEvent).toHaveBeenCalledWith('contact_sales_submit', undefined);
  });

  it('sends picks in tick order, blocks a third, and tracks only the count', async () => {
    const fetchMock = jest.fn().mockResolvedValue({ ok: true });
    global.fetch = fetchMock;
    const user = userEvent.setup();
    render(<ContactSalesForm />);
    await fill(user);

    await user.click(screen.getByLabelText('Night and weekend calls'));
    await user.click(screen.getByLabelText('Paperwork and death certificates'));
    const third = screen.getByLabelText('Keeping families updated');
    expect(third).toHaveAttribute('aria-disabled', 'true');
    expect(third).not.toBeDisabled();
    await user.click(third);
    expect(third).not.toBeChecked();
    expect(screen.getByRole('status')).toHaveTextContent("You've picked 2. Untick one to change.");

    third.focus();
    await user.keyboard(' ');
    expect(third).not.toBeChecked();

    await user.click(screen.getByRole('button', { name: 'Send to sales' }));
    await waitFor(() => screen.getByText('Request received'));
    expect(JSON.parse(fetchMock.mock.calls[0][1].body).painAreas).toEqual([
      'after_hours',
      'paperwork',
    ]);
    expect(trackEvent).toHaveBeenCalledWith('contact_sales_submit', { painAreas: 2 });
  });

  it('unticking frees a slot and Something else points to the message box', async () => {
    const user = userEvent.setup();
    render(<ContactSalesForm />);
    await user.click(screen.getByLabelText('Something else'));
    expect(screen.getByText(/Tell us about it in the message box below\./)).toBeInTheDocument();
    await user.click(screen.getByLabelText('Old or costly software'));
    await user.click(screen.getByLabelText('Paperwork and death certificates'));
    expect(screen.getByRole('status')).toHaveTextContent("You've picked 2");
    await user.click(screen.getByLabelText('Old or costly software'));
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
    await user.click(screen.getByLabelText('Keeping families updated'));
    expect(screen.getByLabelText('Keeping families updated')).toBeChecked();
  });
});
