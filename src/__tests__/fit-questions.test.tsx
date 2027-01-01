import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { trackEvent } from '@/lib/analytics';
import { ContactSalesForm } from '@/components/contact-sales-form';
import { CONTACT_ROLES, DECISION_PATHS } from '@/components/fit-questions';

jest.mock('@/lib/analytics', () => ({ trackEvent: jest.fn() }));

// Copied from the backend ContactRole / DecisionPath enums (backend
// common/discovery/fit.ts); keep in step.
const BACKEND_ROLE_KEYS = ['owner', 'director_manager', 'family_member', 'office_staff', 'other'];
const BACKEND_DECISION_KEYS = ['self', 'with_owner', 'researching', 'not_sure'];

describe('fit questions parity', () => {
  it('matches the backend keys and order', () => {
    expect(CONTACT_ROLES.map((r) => r.value)).toEqual(BACKEND_ROLE_KEYS);
    expect(DECISION_PATHS.map((d) => d.value)).toEqual(BACKEND_DECISION_KEYS);
  });
});

describe('FitQuestions in the contact form', () => {
  beforeEach(() => (trackEvent as jest.Mock).mockClear());

  async function fill(user: ReturnType<typeof userEvent.setup>) {
    await user.type(screen.getByLabelText('Your name'), 'Jane Doe');
    await user.type(screen.getByLabelText('Work email'), 'jane@example.com');
    await user.type(screen.getByLabelText('Funeral home name'), 'Doe Funeral Home');
    await user.type(screen.getByLabelText('Number of locations'), '2');
  }
  const body = (f: jest.Mock) => JSON.parse(f.mock.calls[0][1].body);

  it('puts the role select right after Work email with Choose one first', () => {
    render(<ContactSalesForm />);
    const select = screen.getByLabelText("What's your role? (optional)") as HTMLSelectElement;
    expect(select.options[0]).toHaveTextContent('Choose one');
    expect(select.value).toBe('');
    const email = screen.getByLabelText('Work email');
    expect(email.compareDocumentPosition(select) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(
      select.compareDocumentPosition(screen.getByLabelText('Funeral home name')) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(screen.queryByRole('group', { name: /final call/ })).not.toBeInTheDocument();
  });

  it('omits both fields when nothing is chosen', async () => {
    const user = userEvent.setup();
    const fetchMock = jest.fn().mockResolvedValue({ ok: true });
    global.fetch = fetchMock;
    render(<ContactSalesForm />);
    await fill(user);
    await user.click(screen.getByRole('button', { name: 'Send to sales' }));
    const b = body(fetchMock);
    expect(b).not.toHaveProperty('contactRole');
    expect(b).not.toHaveProperty('decisionPath');
  });

  it('never sends decisionPath for Owner, and clears it when switching to Owner', async () => {
    const user = userEvent.setup();
    const fetchMock = jest.fn().mockResolvedValue({ ok: true });
    global.fetch = fetchMock;
    render(<ContactSalesForm />);
    await fill(user);
    const select = screen.getByLabelText("What's your role? (optional)");
    await user.selectOptions(select, 'office_staff');
    expect(select).toHaveFocus();
    await user.click(screen.getByLabelText("I'm researching for the owner"));
    await user.selectOptions(select, 'owner');
    expect(screen.queryByRole('group', { name: /final call/ })).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Send to sales' }));
    const b = body(fetchMock);
    expect(b.contactRole).toBe('owner');
    expect(b).not.toHaveProperty('decisionPath');
    expect(trackEvent).toHaveBeenCalledWith('contact_sales_submit', { roleGiven: true });
  });

  it('sends role and decisionPath for a non-owner, and Clear drops only the decisionPath', async () => {
    const user = userEvent.setup();
    const fetchMock = jest.fn().mockResolvedValue({ ok: true });
    global.fetch = fetchMock;
    render(<ContactSalesForm />);
    await fill(user);
    await user.selectOptions(
      screen.getByLabelText("What's your role? (optional)"),
      'director_manager',
    );
    const group = screen.getByRole('group', { name: 'Who makes the final call? (optional)' });
    expect(group).toBeInTheDocument();
    await user.click(screen.getByLabelText('I do'));
    const clear = screen.getByRole('button', { name: 'Clear who makes the final call' });
    await user.click(clear);
    expect(screen.getByLabelText('I do')).not.toBeChecked();
    // Clear unmounts itself; focus lands on the first radio, not the page.
    expect(screen.getByLabelText('I do')).toHaveFocus();
    expect(
      screen.queryByRole('button', { name: 'Clear who makes the final call' }),
    ).not.toBeInTheDocument();
    await user.click(screen.getByLabelText('Not sure yet'));
    await user.click(screen.getByRole('button', { name: 'Send to sales' }));
    const b = body(fetchMock);
    expect(b.contactRole).toBe('director_manager');
    expect(b.decisionPath).toBe('not_sure');
  });

  it('drops decisionPath when the role goes back to Choose one', async () => {
    const user = userEvent.setup();
    const fetchMock = jest.fn().mockResolvedValue({ ok: true });
    global.fetch = fetchMock;
    render(<ContactSalesForm />);
    await fill(user);
    const select = screen.getByLabelText("What's your role? (optional)");
    await user.selectOptions(select, 'other');
    await user.click(screen.getByLabelText('I do'));
    await user.selectOptions(select, '');
    await user.click(screen.getByRole('button', { name: 'Send to sales' }));
    const b = body(fetchMock);
    expect(b).not.toHaveProperty('contactRole');
    expect(b).not.toHaveProperty('decisionPath');
    expect(trackEvent).toHaveBeenCalledWith('contact_sales_submit', undefined);
  });

  it('never sends the role itself to analytics', async () => {
    const user = userEvent.setup();
    global.fetch = jest.fn().mockResolvedValue({ ok: true });
    render(<ContactSalesForm />);
    await fill(user);
    await user.selectOptions(
      screen.getByLabelText("What's your role? (optional)"),
      'family_member',
    );
    await user.click(screen.getByRole('button', { name: 'Send to sales' }));
    expect(JSON.stringify((trackEvent as jest.Mock).mock.calls)).not.toMatch(/family_member/);
  });
});
