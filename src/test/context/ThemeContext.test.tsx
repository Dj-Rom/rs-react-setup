import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ThemeProvider, useTheme } from '../../context/ThemeContext';
import { ThemeSwitcher } from '../../components/ThemeSwitcher';
const renderSwitcher = () =>
  render(
    <ThemeProvider>
      <ThemeSwitcher />
    </ThemeProvider>,
  );
const getSwitch = () => screen.getByRole('switch', { name: /dark theme/iu });
const htmlTheme = () => document.documentElement.dataset.theme;
describe('ThemeProvider + ThemeSwitcher', () => {
  afterEach(() => {
    localStorage.clear();
    delete document.documentElement.dataset.theme;
    vi.restoreAllMocks();
  });
  it('defaults to light when nothing is saved', () => {
    renderSwitcher();
    expect(htmlTheme()).toBe('light');
  });
  it('restores saved theme from localStorage', () => {
    localStorage.setItem('theme', 'dark');
    renderSwitcher();
    expect(htmlTheme()).toBe('dark');
    expect(getSwitch()).toHaveAttribute('aria-checked', 'true');
  });
  it('toggles theme and syncs html, localStorage and aria-checked', async () => {
    const user = userEvent.setup();
    renderSwitcher();
    await user.click(getSwitch());
    expect(htmlTheme()).toBe('dark');
    expect(localStorage.getItem('theme')).toBe('dark');
    expect(getSwitch()).toHaveAttribute('aria-checked', 'true');
    await user.click(getSwitch());
    expect(htmlTheme()).toBe('light');
    expect(localStorage.getItem('theme')).toBe('light');
  });
  it('works when localStorage is blocked', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error();
    });
    renderSwitcher();
    expect(htmlTheme()).toBe('light');
  });
});
const Orphan = () => {
  useTheme();
  return null;
};

describe('useTheme', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('throws outside ThemeProvider', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<Orphan />)).toThrow('useTheme must be used within a ThemeProvider');
  });
});
