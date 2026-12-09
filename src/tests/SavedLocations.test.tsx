import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { SavedLocations } from '../components/savedLocations/SavedLocations';
import type { SavedLocation } from '../types/weather';

const FETCHED_AT = new Date('2026-12-09T10:30:00').getTime();
const time = new Date(FETCHED_AT).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

const make = (over: Partial<SavedLocation> = {}): SavedLocation => ({
  id: '1',
  name: 'Minsk',
  latitude: 53.9,
  longitude: 27.56,
  units: 'metric',
  status: 'idle',
  ...over,
});

function setup(locations: SavedLocation[]) {
  const onSelect = vi.fn();
  const onRefetch = vi.fn();
  const onRemove = vi.fn();
  render(
    <SavedLocations
      locations={locations}
      onSelect={onSelect}
      onRefetch={onRefetch}
      onRemove={onRemove}
    />,
  );
  return { onSelect, onRefetch, onRemove };
}

const item = (name: string) => screen.getByText(name).closest('li') as HTMLElement;

describe('SavedLocations: list', () => {
  it('shows the empty state and zero count', () => {
    setup([]);

    expect(screen.getByText('No saved locations yet')).toBeInTheDocument();
    expect(screen.getByText('0 cities')).toBeInTheDocument();
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
  });

  it('renders one item per location with name and unit badge', () => {
    setup([make(), make({ id: '2', name: 'Poznan', units: 'imperial' })]);

    expect(screen.getAllByRole('listitem')).toHaveLength(2);
    expect(screen.getByText('2 cities')).toBeInTheDocument();
    expect(within(item('Minsk')).getByText('°C')).toBeInTheDocument();
    expect(within(item('Poznan')).getByText('°F')).toBeInTheDocument();
  });
});

describe('SavedLocations: subtitle', () => {
  it('shows "No data yet" without weather', () => {
    setup([make()]);

    expect(screen.getByText('No data yet')).toBeInTheDocument();
  });

  it('shows icon, rounded temperature and time in metric', () => {
    setup([make({ weather: { tempC: 3.6, code: 0, fetchedAt: FETCHED_AT } })]);

    expect(screen.getByText(`☀️ 4° · ${time}`)).toBeInTheDocument();
  });

  it('converts the cached °C to °F for imperial', () => {
    setup([make({ units: 'imperial', weather: { tempC: 20, code: 0, fetchedAt: FETCHED_AT } })]);

    expect(screen.getByText(`☀️ 68° · ${time}`)).toBeInTheDocument();
  });

  it('rounds negative temperatures', () => {
    setup([make({ weather: { tempC: -3.7, code: 0, fetchedAt: FETCHED_AT } })]);

    expect(screen.getByText(`☀️ -4° · ${time}`)).toBeInTheDocument();
  });

  it('shows "Updating…" while loading, even if old weather exists', () => {
    setup([make({ status: 'loading', weather: { tempC: 3, code: 0, fetchedAt: FETCHED_AT } })]);

    expect(screen.getByText('Updating…')).toBeInTheDocument();
    expect(screen.queryByText(/·/)).not.toBeInTheDocument();
  });
});

describe('SavedLocations: error', () => {
  it('shows the error as an alert only in error status', () => {
    setup([make({ status: 'error', error: 'Failed to fetch weather data' })]);

    expect(screen.getByRole('alert')).toHaveTextContent('Failed to fetch weather data');
  });

  it('shows no alert for other statuses', () => {
    setup([make({ status: 'success', error: 'stale' })]);

    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});

describe('SavedLocations: actions', () => {
  it('calls onSelect with the location when the card is clicked', async () => {
    const user = userEvent.setup();
    const loc = make();
    const { onSelect, onRefetch, onRemove } = setup([loc]);

    await user.click(within(item('Minsk')).getByText('Minsk'));

    expect(onSelect).toHaveBeenCalledWith(loc);
    expect(onRefetch).not.toHaveBeenCalled();
    expect(onRemove).not.toHaveBeenCalled();
  });

  it('calls onRefetch with the location', async () => {
    const user = userEvent.setup();
    const loc = make();
    const { onSelect, onRefetch } = setup([loc]);

    await user.click(screen.getByRole('button', { name: 'Refresh weather for Minsk' }));

    expect(onRefetch).toHaveBeenCalledWith(loc);
    expect(onSelect).not.toHaveBeenCalled();
  });

  it('calls onRemove with the location', async () => {
    const user = userEvent.setup();
    const loc = make();
    const { onSelect, onRemove } = setup([loc]);

    await user.click(screen.getByRole('button', { name: 'Remove Minsk' }));

    expect(onRemove).toHaveBeenCalledWith(loc);
    expect(onSelect).not.toHaveBeenCalled();
  });

  it('targets the right city when there are several', async () => {
    const user = userEvent.setup();
    const poznan = make({ id: '2', name: 'Poznan' });
    const { onRemove } = setup([make(), poznan]);

    await user.click(screen.getByRole('button', { name: 'Remove Poznan' }));

    expect(onRemove).toHaveBeenCalledTimes(1);
    expect(onRemove).toHaveBeenCalledWith(poznan);
  });

  it('disables only the refresh button of a loading city', async () => {
    const user = userEvent.setup();
    const { onRefetch } = setup([make({ status: 'loading' }), make({ id: '2', name: 'Poznan' })]);

    const loadingRefresh = screen.getByRole('button', { name: 'Refresh weather for Minsk' });
    expect(loadingRefresh).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Refresh weather for Poznan' })).toBeEnabled();

    await user.click(loadingRefresh);
    expect(onRefetch).not.toHaveBeenCalled();
  });

  it('keeps remove and select enabled while loading', () => {
    setup([make({ status: 'loading' })]);

    expect(screen.getByRole('button', { name: 'Remove Minsk' })).toBeEnabled();
    expect(within(item('Minsk')).getByText('Minsk').closest('button')).toBeEnabled();
  });
});
