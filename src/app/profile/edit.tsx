import { Redirect } from 'expo-router';
import { useAuthStore } from '@/features/auth/stores/authStore';
import { EditProfileScreen } from '@/features/profile/components/EditProfileScreen';

export default function EditProfilePage() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  if (!isAuthenticated) {
    return <Redirect href="/(auth)/login" />;
  }

  return <EditProfileScreen />;
}
