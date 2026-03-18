import { Drawer } from 'expo-router/drawer';
import { useColors } from '@/shared/theme';
import { AppSidebar } from '@/shared/components/AppSidebar';

export default function DrawerLayout() {
  const colors = useColors();

  return (
    <Drawer
      drawerContent={(props) => <AppSidebar {...props} />}
      screenOptions={{
        headerShown: false,
        drawerActiveTintColor: colors.accent,
        drawerInactiveTintColor: colors.text.placeholder,
        drawerActiveBackgroundColor: colors.accentMuted,
        drawerStyle: {
          backgroundColor: colors.background.secondary,
          width: 280,
        },
      }}
    >
      <Drawer.Screen
        name="(tabs)"
        options={{
          drawerLabel: 'Menu',
          title: 'Menu',
        }}
      />
      <Drawer.Screen
        name="notifications"
        options={{
          drawerLabel: 'Notificações',
          title: 'Notificações',
        }}
      />
    </Drawer>
  );
}
