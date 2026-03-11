import { Redirect } from 'expo-router';
import { useAuthStore } from '@/features/auth/stores/authStore';
import { ProfileScreen } from '@/features/profile/components/ProfileScreen';

export default function ProfilePage() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  if (!isAuthenticated) {
    return <Redirect href="/(auth)/login" />;
  }

  return <ProfileScreen />;
}
