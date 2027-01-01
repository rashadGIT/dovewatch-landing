import { act, fireEvent, render, screen } from '@testing-library/react';
import { CopyRequest } from '@/components/copy-request';
import { trackEvent } from '@/lib/analytics';
import { SWITCHING_REQUEST } from '@/lib/switching-copy';

jest.mock('@/lib/analytics', () => ({ trackEvent: jest.fn() }));

const TEXT = SWITCHING_REQUEST.paragraphs.join('\n\n');

function stubClipboard(writeText: jest.Mock) {
  Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } });
}

describe('CopyRequest', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    window.getSelection()?.removeAllRanges();
    jest.useFakeTimers();
  });
  afterEach(() => jest.useRealTimers());

  const status = (container: HTMLElement) => container.querySelector('[aria-live="polite"]')!;
  const click = () =>
    act(async () => {
      fireEvent.click(screen.getByRole('button', { name: /^(Copy request|Copied)$/ }));
    });

  it('turns the button into "Copied" for 3 seconds, announces it and records the click', async () => {
    const writeText = jest.fn().mockResolvedValue(undefined);
    stubClipboard(writeText);
    const { container } = render(<CopyRequest />);
    const button = screen.getByRole('button', { name: 'Copy request' });
    expect(button.className).toMatch(/sm:min-w-44/);
    expect(status(container)).toBeEmptyDOMElement();

    await click();

    expect(writeText).toHaveBeenCalledWith(TEXT);
    expect(button).toHaveTextContent('Copied');
    expect(status(container)).toHaveTextContent('Copied');
    expect(status(container)).toHaveClass('sr-only');
    expect(trackEvent).toHaveBeenCalledWith('switching_request_copy');
    act(() => {
      jest.advanceTimersByTime(2999);
    });
    expect(button).toHaveTextContent('Copied');
    act(() => {
      jest.advanceTimersByTime(1);
    });
    expect(button).toHaveTextContent('Copy request');
    expect(status(container)).toBeEmptyDOMElement();
  });

  it('re-announces and restarts the 3 seconds on a second press', async () => {
    stubClipboard(jest.fn().mockResolvedValue(undefined));
    const { container } = render(<CopyRequest />);

    await click();
    const first = status(container).firstElementChild;
    act(() => {
      jest.advanceTimersByTime(2000);
    });
    await click();

    expect(status(container).firstElementChild).not.toBe(first);
    act(() => {
      jest.advanceTimersByTime(2999);
    });
    expect(status(container)).toHaveTextContent('Copied');
  });

  it('selects the text, shows what to press and records the failure when copying is rejected', async () => {
    stubClipboard(jest.fn().mockRejectedValue(new Error('denied')));
    const { container } = render(<CopyRequest />);

    await click();

    expect(status(container)).toHaveTextContent(
      'The request is selected. Press Ctrl+C to copy it (Cmd+C on a Mac). On a phone, press and hold the text.',
    );
    expect(status(container)).not.toHaveClass('sr-only');
    expect(status(container)).not.toHaveClass('text-center');
    const selected = window.getSelection()!.toString();
    for (const paragraph of SWITCHING_REQUEST.paragraphs) expect(selected).toContain(paragraph);
    expect(trackEvent).toHaveBeenCalledWith('switching_request_copy_failed');
    expect(trackEvent).not.toHaveBeenCalledWith('switching_request_copy');
  });

  it('shows the hint, the letter with its sign-off lines, a 44px button and a mailto', () => {
    render(<CopyRequest />);

    expect(screen.getByText('Fill in the parts in [brackets] before you send it.')).toBeInTheDocument();
    const paragraphs = screen.getByTestId('switching-request-text').querySelectorAll('p');
    expect(paragraphs).toHaveLength(3);
    expect(paragraphs[0]).toHaveTextContent('statements of goods and services selected, as files.');
    expect(paragraphs[2]!.textContent).toBe('Thank you.\n[Funeral home name]\n[Your name]\n[Phone]');
    expect(paragraphs[2]).toHaveClass('whitespace-pre-line');
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
    const button = screen.getByRole('button', { name: 'Copy request' });
    expect(button.className).toMatch(/min-h-11/);
    expect(button.className).toMatch(/w-full/);
    const link = screen.getByRole('link', { name: 'Email it to yourself' });
    expect(link).toHaveClass('text-base');
    expect(screen.getByText('Opens your email app.')).toBeInTheDocument();
    const href = link.getAttribute('href')!;
    expect(href.startsWith('mailto:?subject=')).toBe(true);
    const body = decodeURIComponent(href.split('&body=')[1]!);
    expect(body).toBe(TEXT.replace(/\n/g, '\r\n'));
    expect(body).toContain('Thank you.\r\n[Funeral home name]\r\n[Your name]\r\n[Phone]');
  });
});
