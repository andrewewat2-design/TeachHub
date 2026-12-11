import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';

jest.mock('lucide-react', () => ({
  Loader2: (props: Record<string, unknown>) => {
    const React = require('react');
    return React.createElement('svg', props);
  },
}));

import { LoadingSpinner, LoadingOverlay, LoadingSkeleton } from '../LoadingSpinner';

describe('LoadingSpinner', () => {
  it('renders with default props', () => {
    const { container } = render(<LoadingSpinner />);
    expect(container.firstChild).toBeInTheDocument();
  });

  it('renders with text', () => {
    render(<LoadingSpinner text="Loading data..." />);
    expect(screen.getByText('Loading data...')).toBeInTheDocument();
  });

  it('applies correct size classes', () => {
    const { rerender } = render(<LoadingSpinner size="sm" />);
    expect(document.querySelector('.h-4.w-4')).toBeInTheDocument();
    rerender(<LoadingSpinner size="lg" />);
    expect(document.querySelector('.h-8.w-8')).toBeInTheDocument();
  });
});

describe('LoadingOverlay', () => {
  it('shows overlay when loading', () => {
    render(
      <LoadingOverlay isLoading={true} text="Processing...">
        <div>Content</div>
      </LoadingOverlay>
    );
    expect(screen.getByText('Processing...')).toBeInTheDocument();
    expect(screen.getByText('Content')).toBeInTheDocument();
  });

  it('hides overlay when not loading', () => {
    render(
      <LoadingOverlay isLoading={false}>
        <div>Content</div>
      </LoadingOverlay>
    );
    expect(screen.queryByText('Loading...')).not.toBeInTheDocument();
    expect(screen.getByText('Content')).toBeInTheDocument();
  });
});

describe('LoadingSkeleton', () => {
  it('renders correct number of skeleton items', () => {
    const { container } = render(<LoadingSkeleton count={3} />);
    expect(container.querySelectorAll('.animate-pulse')).toHaveLength(3);
  });

  it('renders single skeleton by default', () => {
    const { container } = render(<LoadingSkeleton />);
    expect(container.querySelectorAll('.animate-pulse')).toHaveLength(1);
  });
});
