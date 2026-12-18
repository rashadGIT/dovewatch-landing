import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ContactSalesForm } from '@/components/contact-sales-form';

describe('ContactSalesForm', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('submits the form fields to the backend and shows a success state', async () => {
    const fetchMock = jest.fn().mockResolvedValue({ ok: true });
    global.fetch = fetchMock;
    const user = userEvent.setup();

    render(<ContactSalesForm />);

    await user.type(screen.getByLabelText('Your name'), 'Jane Doe');
    await user.type(screen.getByLabelText('Work email'), 'jane@example.com');
    await user.type(screen.getByLabelText('Funeral home name'), 'Doe Family Funeral Home');
    await user.type(screen.getByLabelText('Number of locations'), '5');
    await user.click(screen.getByRole('button', { name: 'Send to sales' }));

    await waitFor(() => screen.getByText('Request received'));

    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining('/contact-sales'),
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({
          name: 'Jane Doe',
          email: 'jane@example.com',
          funeralHomeName: 'Doe Family Funeral Home',
          locationCount: 5,
          message: undefined,
        }),
      }),
    );
  });

  it('sends what the home uses today, with the pain point, when chosen', async () => {
    const fetchMock = jest.fn().mockResolvedValue({ ok: true });
    global.fetch = fetchMock;
    const user = userEvent.setup();

    render(<ContactSalesForm />);

    expect(screen.queryByLabelText(/one thing you'd fix/i)).not.toBeInTheDocument();
    await user.type(screen.getByLabelText('Your name'), 'Jane Doe');
    await user.type(screen.getByLabelText('Work email'), 'jane@example.com');
    await user.type(screen.getByLabelText('Funeral home name'), 'Doe Family Funeral Home');
    await user.type(screen.getByLabelText('Number of locations'), '2');
    await user.selectOptions(screen.getByLabelText(/what do you use today/i), 'tribute');
    await user.type(screen.getByLabelText(/one thing you'd fix/i), 'Too many clicks');
    await user.click(screen.getByRole('button', { name: 'Send to sales' }));

    await waitFor(() => screen.getByText('Request received'));
    const body = JSON.parse(fetchMock.mock.calls[0][1].body);
    expect(body).toMatchObject({ previousSoftware: 'tribute', painPoint: 'Too many clicks' });
    expect(body).not.toHaveProperty('previousSoftwareOther');
  });

  it('asks for the name when "Other" is chosen and sends it', async () => {
    const fetchMock = jest.fn().mockResolvedValue({ ok: true });
    global.fetch = fetchMock;
    const user = userEvent.setup();

    render(<ContactSalesForm />);

    await user.type(screen.getByLabelText('Your name'), 'Jane Doe');
    await user.type(screen.getByLabelText('Work email'), 'jane@example.com');
    await user.type(screen.getByLabelText('Funeral home name'), 'Doe Family Funeral Home');
    await user.type(screen.getByLabelText('Number of locations'), '1');
    await user.selectOptions(screen.getByLabelText(/what do you use today/i), 'other');
    await user.type(screen.getByLabelText('Which software?'), 'HomeGrown FD');
    await user.click(screen.getByRole('button', { name: 'Send to sales' }));

    await waitFor(() => screen.getByText('Request received'));
    const body = JSON.parse(fetchMock.mock.calls[0][1].body);
    expect(body).toMatchObject({ previousSoftware: 'other', previousSoftwareOther: 'HomeGrown FD' });
    expect(body).not.toHaveProperty('painPoint');
  });

  it('shows an error message if the submission fails', async () => {
    global.fetch = jest.fn().mockResolvedValue({ ok: false, status: 500 });
    const user = userEvent.setup();

    render(<ContactSalesForm />);

    await user.type(screen.getByLabelText('Your name'), 'Jane Doe');
    await user.type(screen.getByLabelText('Work email'), 'jane@example.com');
    await user.type(screen.getByLabelText('Funeral home name'), 'Doe Family Funeral Home');
    await user.type(screen.getByLabelText('Number of locations'), '5');
    await user.click(screen.getByRole('button', { name: 'Send to sales' }));

    await waitFor(() => screen.getByText(/something went wrong/i));
  });
});
