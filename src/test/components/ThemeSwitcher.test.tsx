import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import { ThemeProvider } from '../../context/ThemeContext';
import { ThemeSwitcher } from '../../components/ThemeSwitcher';

const renderSwitch = () =>
  render(
    <ThemeProvider>
      <ThemeSwitcher />
    </ThemeProvider>,
  );

describe('ThemeSwitcher', () => {
  afterEach(() => {
    localStorage.clear();
    delete document.documentElement.dataset.theme;
  });

  it('is unchecked in light theme', () => {
    renderSwitch();
    expect(screen.getByRole('switch', { name: 'Dark theme' })).toHaveAttribute(
      'aria-checked',
      'false',
    );
  });

  it('switches to dark theme on click', async () => {
    renderSwitch();
    const toggle = screen.getByRole('switch', { name: 'Dark theme' });
    await userEvent.setup().click(toggle);
    expect(toggle).toHaveAttribute('aria-checked', 'true');
    expect(document.documentElement.dataset.theme).toBe('dark');
  });
});
