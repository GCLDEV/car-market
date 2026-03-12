import { Tabs } from 'expo-router';
import { FloatingTabBar } from '@/shared/components/FloatingTabBar';

export default function TabsLayout() {
  return (
    <Tabs
      tabBar={(props) => <FloatingTabBar {...props} />}
      screenOptions={{
        headerShown: false,
        tabBarHideOnKeyboard: true,
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Home' }} />
      <Tabs.Screen name="favorites" options={{ title: 'Favoritos' }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile' }} />
      <Tabs.Screen
        name="search"
        options={{
          href: null,
          title: 'Buscar',
        }}
      />
      <Tabs.Screen
        name="conversations"
        options={{
          href: null,
          title: 'Conversas',
        }}
      />
    </Tabs>
  );
}
