import '../../global.css';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GluestackUIProvider } from '@/shared/components/ui/gluestack-ui-provider';
import { Providers } from '@/containers/Providers';
import { StoreHydrationGate } from '@/containers/StoreHydrationGate';

export default function RootLayout() {
  return (
    <Providers>
      <GluestackUIProvider mode="dark">
        <StatusBar style="light" />
        <StoreHydrationGate>
          <Stack screenOptions={{ headerShown: false, animation: 'fade' }} />
        </StoreHydrationGate>
      </GluestackUIProvider>
    </Providers>
  );
}
