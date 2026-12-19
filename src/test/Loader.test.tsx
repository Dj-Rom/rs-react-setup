import { render, screen } from '@testing-library/react';
import Loader from '../components/Loader';

describe('Loader', () => {
  it('announces the loading state', () => {
    render(<Loader />);

    expect(screen.getByRole('status')).toHaveTextContent('Loading...');
  });
});
