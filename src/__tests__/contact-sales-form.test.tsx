import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { trackEvent } from '@/lib/analytics';
import { ContactHeading, ContactSalesForm } from '@/components/contact-sales-form';

jest.mock('@/lib/analytics', () => ({ trackEvent: jest.fn() }));

describe('ContactSalesForm', () => {
  beforeEach(() => (trackEvent as jest.Mock).mockClear());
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
    expect(body).toMatchObject({
      previousSoftware: 'other',
      previousSoftwareOther: 'HomeGrown FD',
    });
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

describe('ContactSalesForm walkthrough topic', () => {
  function setSearch(search: string) {
    window.history.pushState({}, '', `/contact${search}`);
  }
  afterEach(() => setSearch(''));

  it('prefills the message and location count and retitles the page for topic=walkthrough', async () => {
    setSearch('?topic=walkthrough');
    render(
      <>
        <ContactHeading />
        <ContactSalesForm />
      </>,
    );
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Get a 15-minute walkthrough' }),
    ).toBeInTheDocument();
    expect(screen.getByLabelText(/anything else we should know/i)).toHaveValue(
      "I'd like a 15-minute walkthrough with our own price list.",
    );
    expect(screen.getByLabelText('Number of locations')).toHaveValue(1);
    expect(screen.getByLabelText('Link to your price list (optional)')).toBeInTheDocument();
    expect(screen.getByText('Your services, your prices')).toBeInTheDocument();
    expect(screen.queryByText('Enterprise plan')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Request my walkthrough' })).toBeInTheDocument();
  });

  it('does not prefill anything without the topic', () => {
    setSearch('?topic=other');
    render(
      <>
        <ContactHeading />
        <ContactSalesForm />
      </>,
    );
    expect(screen.getByRole('heading', { level: 1, name: 'Contact sales' })).toBeInTheDocument();
    expect(screen.getByLabelText(/anything else we should know/i)).toHaveValue('');
    expect(screen.getByLabelText('Number of locations')).toHaveValue(null);
    expect(screen.queryByLabelText(/link to your price list/i)).not.toBeInTheDocument();
    expect(screen.getByText('Enterprise plan')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Send to sales' })).toBeInTheDocument();
  });

  it('submits a walkthrough: location count from the field (default 1), price list in the message, success card, topic event', async () => {
    setSearch('?topic=walkthrough');
    const fetchMock = jest.fn().mockResolvedValue({ ok: true });
    global.fetch = fetchMock;
    const user = userEvent.setup();
    render(<ContactSalesForm />);
    await screen.findByLabelText('Link to your price list (optional)');
    await user.type(screen.getByLabelText('Your name'), 'Jane Doe');
    await user.type(screen.getByLabelText('Work email'), 'jane@example.com');
    await user.type(screen.getByLabelText('Funeral home name'), 'Doe FH');
    await user.type(screen.getByLabelText('Link to your price list (optional)'), 'https://doefh.com/gpl');
    await user.click(screen.getByRole('button', { name: 'Request my walkthrough' }));

    await screen.findByRole('heading', { name: 'Walkthrough requested' });
    expect(screen.getByText("We'll email you within one business day to pick a time.")).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back to the tour' })).toHaveAttribute('href', '/tour');
    const body = JSON.parse(fetchMock.mock.calls[0][1].body);
    expect(body.locationCount).toBe(1);
    expect(body.message).toBe(
      "I'd like a 15-minute walkthrough with our own price list.\n\nPrice list: https://doefh.com/gpl",
    );
    expect(body).not.toHaveProperty('priceListUrl');
    expect(trackEvent).toHaveBeenCalledWith('contact_sales_submit', { topic: 'walkthrough' });
  });

  it('sends the location count typed into the field in walkthrough mode', async () => {
    setSearch('?topic=walkthrough');
    const fetchMock = jest.fn().mockResolvedValue({ ok: true });
    global.fetch = fetchMock;
    const user = userEvent.setup();
    render(<ContactSalesForm />);
    await screen.findByLabelText('Link to your price list (optional)');
    await user.type(screen.getByLabelText('Your name'), 'J');
    await user.type(screen.getByLabelText('Work email'), 'j@example.com');
    await user.type(screen.getByLabelText('Funeral home name'), 'FH');
    await user.clear(screen.getByLabelText('Number of locations'));
    await user.type(screen.getByLabelText('Number of locations'), '4');
    await user.click(screen.getByRole('button', { name: 'Request my walkthrough' }));
    await screen.findByText('Walkthrough requested');
    expect(JSON.parse(fetchMock.mock.calls[0][1].body).locationCount).toBe(4);
  });

  it('omits the price list line when blank, and tracks the plain event outside walkthrough mode', async () => {
    setSearch('?topic=walkthrough');
    const fetchMock = jest.fn().mockResolvedValue({ ok: true });
    global.fetch = fetchMock;
    const user = userEvent.setup();
    const { unmount } = render(<ContactSalesForm />);
    await screen.findByLabelText('Link to your price list (optional)');
    await user.type(screen.getByLabelText('Your name'), 'J');
    await user.type(screen.getByLabelText('Work email'), 'j@example.com');
    await user.type(screen.getByLabelText('Funeral home name'), 'FH');
    await user.click(screen.getByRole('button', { name: 'Request my walkthrough' }));
    await screen.findByText('Walkthrough requested');
    expect(JSON.parse(fetchMock.mock.calls[0][1].body).message).not.toMatch(/Price list/);
    unmount();

    setSearch('');
    (trackEvent as jest.Mock).mockClear();
    global.fetch = jest.fn().mockResolvedValue({ ok: true });
    render(<ContactSalesForm />);
    await user.type(screen.getByLabelText('Your name'), 'J');
    await user.type(screen.getByLabelText('Work email'), 'j@example.com');
    await user.type(screen.getByLabelText('Funeral home name'), 'FH');
    await user.type(screen.getByLabelText('Number of locations'), '3');
    await user.click(screen.getByRole('button', { name: 'Send to sales' }));
    await screen.findByText('Request received');
    expect(trackEvent).toHaveBeenCalledWith('contact_sales_submit', undefined);
  });
});

describe('ContactSalesForm switching topic (Law 39)', () => {
  beforeEach(() => (trackEvent as jest.Mock).mockClear());
  afterEach(() => window.history.pushState({}, '', '/contact'));

  async function fillAndSend(submit: string, system?: string) {
    const user = userEvent.setup();
    await user.type(screen.getByLabelText('Your name'), 'Jane Doe');
    await user.type(screen.getByLabelText('Work email'), 'jane@example.com');
    await user.type(screen.getByLabelText('Funeral home name'), 'Doe FH');
    const count = screen.getByLabelText('Number of locations');
    if (!(count as HTMLInputElement).value) await user.type(count, '2');
    if (system) await user.selectOptions(screen.getByLabelText(/what do you use today/i), system);
    if (system === 'other') await user.type(screen.getByLabelText('Which software?'), 'Home grown');
    await user.click(screen.getByRole('button', { name: submit }));
  }

  const switchingLink = () =>
    screen.queryByRole('link', { name: /Switching from another system\? See how moving your records works/ });

  it('retitles the page and pre-fills the message and location count', async () => {
    window.history.pushState({}, '', '/contact?topic=switching');
    render(
      <>
        <ContactHeading />
        <ContactSalesForm />
      </>,
    );

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Talk to us about your move' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Switching to DoveWatch')).toBeInTheDocument();
    expect(screen.queryByText('Enterprise plan')).not.toBeInTheDocument();
    expect(screen.getByText(/how far back your cases go/)).toHaveTextContent(
      "Tell us what you use today and how far back your cases go. We'll reply within one business day.",
    );
    expect(screen.getByLabelText(/anything else we should know/i)).toHaveValue(
      "We'd like help moving our records to DoveWatch.\nOur cases go back to: ",
    );
    expect(screen.getByLabelText('Number of locations')).toHaveValue(1);
    expect(screen.getByRole('button', { name: 'Send' })).toBeInTheDocument();
    expect(screen.queryByLabelText(/link to your price list/i)).not.toBeInTheDocument();
  });

  it('falls back to the default copy for an unknown topic', async () => {
    window.history.pushState({}, '', '/contact?topic=nonsense');
    render(
      <>
        <ContactHeading />
        <ContactSalesForm />
      </>,
    );

    expect(screen.getByRole('heading', { level: 1, name: 'Contact sales' })).toBeInTheDocument();
    expect(screen.getByText('Enterprise plan')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Send to sales' })).toBeInTheDocument();
    expect(screen.getByLabelText(/anything else we should know/i)).toHaveValue('');
    expect(screen.getByLabelText('Number of locations')).toHaveValue(null);
  });

  it('never posts the topic, tracks it, and returns to /switching without the extra link', async () => {
    window.history.pushState({}, '', '/contact?topic=switching');
    const fetchMock = jest.fn().mockResolvedValue({ ok: true });
    global.fetch = fetchMock;
    render(<ContactSalesForm />);
    await screen.findByRole('button', { name: 'Send' });

    await fillAndSend('Send', 'osiris');

    await screen.findByText("Thanks. We'll email you within one business day to plan your move.");
    expect(screen.getByRole('link', { name: 'Back to how switching works' })).toHaveAttribute(
      'href',
      '/switching',
    );
    expect(screen.getByRole('link', { name: /^Back to/ })).toHaveClass('inline-flex', 'min-h-11');
    expect(screen.queryByRole('link', { name: 'Back to pricing' })).not.toBeInTheDocument();
    expect(switchingLink()).not.toBeInTheDocument();
    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).not.toHaveProperty('topic');
    expect(trackEvent).toHaveBeenCalledWith('contact_sales_submit', { topic: 'switching' });
  });

  describe.each([
    ['the plain form', '/contact', 'Send to sales', 'Request received'],
    ['the walkthrough form', '/contact?topic=walkthrough', 'Request my walkthrough', 'Walkthrough requested'],
  ])('success link on %s', (_name, url, submit, heading) => {
    it.each([
      ['osiris', true],
      ['other', true],
      ['paper_spreadsheets', false],
      [undefined, false],
    ])('for "%s" is shown: %s', async (system, shown) => {
      window.history.pushState({}, '', url);
      global.fetch = jest.fn().mockResolvedValue({ ok: true });
      render(<ContactSalesForm />);
      await screen.findByRole('button', { name: submit });

      await fillAndSend(submit, system);
      await screen.findByRole('heading', { name: heading });
      expect(screen.getByRole('link', { name: /^Back to/ })).toHaveClass('inline-flex', 'min-h-11');

      if (shown) {
        expect(switchingLink()).toHaveAttribute('href', '/switching');
        expect(switchingLink()!.className).toMatch(/min-h-11/);
      } else {
        expect(switchingLink()).not.toBeInTheDocument();
      }
    });
  });
});
