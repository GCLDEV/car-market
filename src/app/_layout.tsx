import '../../global.css';
import { View } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { GluestackUIProvider } from '@/shared/components/ui/gluestack-ui-provider';
import { Providers } from '@/containers/Providers';
import { StoreHydrationGate } from '@/containers/StoreHydrationGate';
import { useThemeStore } from '@/features/theme/stores/themeStore';

const GRADIENT_COLORS = ['#0DA6F2', '#0a8cd4', '#0873a8'] as const;

function StatusBarGradient() {
  const insets = useSafeAreaInsets();
  if (insets.top <= 0) return null;
  return (
    <View
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: insets.top,
        zIndex: 9999,
        overflow: 'hidden',
      }}
      pointerEvents="none"
    >
      <LinearGradient
        colors={GRADIENT_COLORS}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ flex: 1 }}
      />
    </View>
  );
}

export default function RootLayout() {
  const mode = useThemeStore((s) => s.mode);

  return (
    <Providers>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <SafeAreaProvider>
          <GluestackUIProvider mode={mode}>
            <StatusBar style="light" />
            <StatusBarGradient />
            <View style={{ flex: 1 }}>
              <StoreHydrationGate>
                <Stack screenOptions={{ headerShown: false, animation: 'fade' }} />
              </StoreHydrationGate>
            </View>
          </GluestackUIProvider>
        </SafeAreaProvider>
      </GestureHandlerRootView>
    </Providers>
  );
}
