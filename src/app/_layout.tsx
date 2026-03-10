import '../../global.css';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GluestackUIProvider } from '@/shared/components/ui/gluestack-ui-provider';
import { Providers } from '@/containers/Providers';

export default function RootLayout() {
  return (
    <Providers>
      <GluestackUIProvider mode="dark">
        <StatusBar style="light" />
        <Stack screenOptions={{ headerShown: false, animation: 'fade' }} />
      </GluestackUIProvider>
    </Providers>
  );
}
