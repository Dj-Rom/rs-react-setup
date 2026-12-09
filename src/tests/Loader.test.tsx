import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Loader } from '../components/loader/Loader';

describe('Loader', () => {
  it('renders the loading heading', () => {
    render(<Loader />);

    expect(screen.getByRole('heading', { level: 3, name: /loading weather/i })).toBeInTheDocument();
  });

  it('renders the description text', () => {
    render(<Loader />);

    expect(screen.getByText(/getting the latest forecast for you/i)).toBeInTheDocument();
  });

  it('renders the loader container as the root element', () => {
    const { container } = render(<Loader />);

    expect(container.firstChild).toHaveClass('loader-container');
  });

  it('renders the weather animation with sun parts', () => {
    const { container } = render(<Loader />);

    const weatherLoader = container.querySelector('.weather-loader');
    expect(weatherLoader).toBeInTheDocument();

    const sun = weatherLoader?.querySelector('.sun');
    expect(sun).toBeInTheDocument();
    expect(sun?.querySelector('.sun-core')).toBeInTheDocument();
    expect(sun?.querySelector('.sun-rays')).toBeInTheDocument();
  });

  it('renders two clouds', () => {
    const { container } = render(<Loader />);

    const clouds = container.querySelectorAll('.cloud');
    expect(clouds).toHaveLength(2);
    expect(clouds[0]).toHaveClass('cloud-one');
    expect(clouds[1]).toHaveClass('cloud-two');
  });

  it('matches snapshot', () => {
    const { container } = render(<Loader />);

    expect(container).toMatchSnapshot();
  });
});
