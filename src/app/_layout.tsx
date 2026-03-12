import '../../global.css';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GluestackUIProvider } from '@/shared/components/ui/gluestack-ui-provider';
import { Providers } from '@/containers/Providers';
import { StoreHydrationGate } from '@/containers/StoreHydrationGate';
import { useThemeStore } from '@/features/theme/stores/themeStore';

function getStatusBarStyle(mode: 'light' | 'dark' | 'system') {
  if (mode === 'light') return 'dark';
  if (mode === 'dark') return 'light';
  return 'auto';
}

export default function RootLayout() {
  const mode = useThemeStore((s) => s.mode);

  return (
    <Providers>
      <GluestackUIProvider mode={mode}>
        <StatusBar style={getStatusBarStyle(mode)} />
        <StoreHydrationGate>
          <Stack screenOptions={{ headerShown: false, animation: 'fade' }} />
        </StoreHydrationGate>
      </GluestackUIProvider>
    </Providers>
  );
}
