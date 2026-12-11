import { Text } from 'react-native';
import { screen } from '@testing-library/react-native';
import { useQueryClient } from '@tanstack/react-query';
import { Providers } from './Providers';
import { renderWithProviders } from '@test-utils/render';

function Child() {
  const client = useQueryClient();
  return <Text>{client ? 'providers-ready' : 'missing'}</Text>;
}

describe('Providers', () => {
  it('mounts the app providers and renders the children', async () => {
    await renderWithProviders(
      <Providers>
        <Child />
      </Providers>,
    );

    expect(screen.getByText('providers-ready')).toBeOnTheScreen();
  });
});
