import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Img } from '../../components/Img';

describe('Img', () => {
  it('shows a spinner until the image loads', () => {
    render(<Img src="/a.jpg" alt="cover" />);
    expect(screen.getByLabelText('Loading')).toBeInTheDocument();
    fireEvent.load(screen.getByRole('img', { name: 'cover' }));
    expect(screen.queryByLabelText('Loading')).not.toBeInTheDocument();
  });

  it('switches to the fallback image on the first error', () => {
    render(<Img src="/broken.jpg" alt="cover" />);
    fireEvent.error(screen.getByRole('img', { name: 'cover' }));
    expect(screen.getByRole('img', { name: 'cover' })).toHaveAttribute(
      'src',
      '/images/placeholder.jpeg',
    );
  });

  it('stops spinning when the fallback also fails', () => {
    render(<Img src="/broken.jpg" alt="cover" />);
    const img = screen.getByRole('img', { name: 'cover' });
    fireEvent.error(img);
    fireEvent.error(img);
    expect(screen.queryByLabelText('Loading')).not.toBeInTheDocument();
  });
});
