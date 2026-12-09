import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ErrorBoundary } from '../components/errorBoundary/ErrorBoundary';
import { ErrorTestButton } from '../components/errorBoundary/ErrorTestButton';
import type { MockInstance } from 'vitest';
function AlwaysThrows(): never {
  throw new Error('Boom');
}

function ThrowsNonError(): never {
  // eslint-disable-next-line @typescript-eslint/only-throw-error
  throw 'string error';
}

describe('ErrorBoundary', () => {
  let consoleErrorSpy: MockInstance<typeof console.error>;

  beforeEach(() => {
    consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders children when there is no error', () => {
    render(
      <ErrorBoundary>
        <p>Child content</p>
      </ErrorBoundary>,
    );

    expect(screen.getByText('Child content')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('shows the fallback UI when a child throws', () => {
    render(
      <ErrorBoundary>
        <AlwaysThrows />
      </ErrorBoundary>,
    );

    const alert = screen.getByRole('alert');
    expect(alert).toHaveClass('error-boundary');
    expect(
      screen.getByRole('heading', { level: 2, name: /something went wrong/i }),
    ).toBeInTheDocument();
    expect(screen.getByText('Boom')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /try again/i })).toBeInTheDocument();
  });

  it('shows "Unknown error" when the thrown value has no message', () => {
    render(
      <ErrorBoundary>
        <ThrowsNonError />
      </ErrorBoundary>,
    );

    expect(screen.getByText('Unknown error')).toBeInTheDocument();
  });

  it('logs the caught error in componentDidCatch', () => {
    render(
      <ErrorBoundary>
        <AlwaysThrows />
      </ErrorBoundary>,
    );

    const boundaryCall = consoleErrorSpy.mock.calls.find(
      (call) => call[0] === 'ErrorBoundary caught an error:',
    );

    expect(boundaryCall).toBeDefined();
    expect(boundaryCall?.[1]).toBeInstanceOf(Error);
    expect((boundaryCall?.[1] as Error | undefined)?.message).toBe('Boom');
  });

  it('catches the error from ErrorTestButton after click', () => {
    render(
      <ErrorBoundary>
        <ErrorTestButton />
      </ErrorBoundary>,
    );

    fireEvent.click(screen.getByRole('button', { name: /test error/i }));

    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(screen.getByText('Test Error Boundary')).toBeInTheDocument();
  });

  it('renders children again after clicking "Try again"', () => {
    render(
      <ErrorBoundary>
        <ErrorTestButton />
      </ErrorBoundary>,
    );

    fireEvent.click(screen.getByRole('button', { name: /test error/i }));
    fireEvent.click(screen.getByRole('button', { name: /try again/i }));

    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /test error/i })).toBeInTheDocument();
  });

  it('shows the fallback again if the child still throws after reset', () => {
    render(
      <ErrorBoundary>
        <AlwaysThrows />
      </ErrorBoundary>,
    );

    fireEvent.click(screen.getByRole('button', { name: /try again/i }));

    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(screen.getByText('Boom')).toBeInTheDocument();
  });
});
