import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { TrashIcon } from '../../components/TrashIcon';

describe('TrashIcon', () => {
  it('renders a decorative svg hidden from assistive tech', () => {
    const { container } = render(<TrashIcon />);
    const svg = container.querySelector('svg');
    expect(svg).toHaveAttribute('aria-hidden', 'true');
    expect(svg).toHaveAttribute('width', '18');
    expect(svg?.querySelector('path')).toBeInTheDocument();
  });
});
