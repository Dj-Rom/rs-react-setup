import { fireEvent, render } from '@testing-library/react';
import styles from '../styles/thumb.module.css';
import Thumb from '../components/Thumb';

const SRC = 'https://example.com/rick.jpeg';

function setup() {
  const { container } = render(<Thumb src={SRC} />);

  return {
    image: container.querySelector('img') as HTMLImageElement,
    spinner: () => container.querySelector(`.${styles.spinner}`),
  };
}

describe('Thumb', () => {
  it('renders a decorative image with the given src', () => {
    const { image } = setup();

    expect(image).toHaveAttribute('src', SRC);
    expect(image).toHaveAttribute('alt', '');
  });

  it('shows the spinner while the image is loading', () => {
    const { spinner } = setup();

    expect(spinner()).toBeInTheDocument();
  });

  it('hides the spinner when the image has loaded', () => {
    const { image, spinner } = setup();

    fireEvent.load(image);

    expect(spinner()).not.toBeInTheDocument();
  });

  it('hides the spinner when the image fails to load', () => {
    const { image, spinner } = setup();

    fireEvent.error(image);

    expect(spinner()).not.toBeInTheDocument();
  });
});
