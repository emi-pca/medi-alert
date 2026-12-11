import { act, fireEvent, render, waitFor } from '@testing-library/react-native';
import { HomeScreen } from './HomeScreen';
import type { HomeRepository } from '../../application/ports/HomeRepository';

jest.mock('expo-router', () => ({ router: { push: jest.fn() } }));

describe('HomeScreen', () => {
  it('renders metrics from the composed repository', async () => {
    const repository: HomeRepository = {
      getActions: () => [],
      getMetrics: async () => [{ id: 'total', label: 'Total', value: '24', tone: 'primary' }],
    };

    const { getByText } = render(<HomeScreen repository={repository} />);

    await waitFor(() => expect(getByText('24')).toBeTruthy());
    expect(getByText('Total')).toBeTruthy();
  });

  it('renders the initial error and retries without losing the feature boundary', async () => {
    let attempts = 0;
    const repository: HomeRepository = {
      getActions: () => [],
      getMetrics: async () => {
        attempts += 1;
        if (attempts === 1) throw new Error('temporary');
        return [{ id: 'recovered', label: 'Recovered', value: '1', tone: 'success' }];
      },
    };

    const { getByText } = render(<HomeScreen repository={repository} />);

    await waitFor(() => expect(getByText('Reintentar')).toBeTruthy());
    await act(async () => fireEvent.press(getByText('Reintentar')));
    await waitFor(() => expect(getByText('Recovered')).toBeTruthy());
  });

  it('renders the empty state after a successful empty response', async () => {
    const repository: HomeRepository = { getActions: () => [], getMetrics: async () => [] };
    const { getByText } = render(<HomeScreen repository={repository} />);

    await waitFor(() => expect(getByText('Aún no tienes actividad')).toBeTruthy());
    expect(getByText('Cuando tengas actividad, aparecerá aquí.')).toBeTruthy();
  });
});
