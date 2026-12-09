import { Component, type ReactNode } from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ErrorTestButton } from '../components/errorBoundary/ErrorTestButton';

type BoundaryProps = { children: ReactNode };
type BoundaryState = { error: Error | null };

class TestErrorBoundary extends Component<BoundaryProps, BoundaryState> {
  state: BoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): BoundaryState {
    return { error };
  }

  render() {
    if (this.state.error) {
      return <p role="alert">Caught: {this.state.error.message}</p>;
    }
    return this.props.children;
  }
}

describe('ErrorTestButton', () => {
  beforeEach(() => {
    // React logs caught render errors to console.error — silence the noise
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders the button with correct text and class', () => {
    render(<ErrorTestButton />);

    const button = screen.getByRole('button', { name: /test error/i });
    expect(button).toBeInTheDocument();
    expect(button).toHaveClass('error-test-button');
  });

  it('does not throw before the button is clicked', () => {
    render(
      <TestErrorBoundary>
        <ErrorTestButton />
      </TestErrorBoundary>,
    );

    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('throws an error after click that is caught by an error boundary', () => {
    render(
      <TestErrorBoundary>
        <ErrorTestButton />
      </TestErrorBoundary>,
    );

    fireEvent.click(screen.getByRole('button', { name: /test error/i }));

    expect(screen.getByRole('alert')).toHaveTextContent('Caught: Test Error Boundary');
    expect(screen.queryByRole('button', { name: /test error/i })).not.toBeInTheDocument();
  });
});
