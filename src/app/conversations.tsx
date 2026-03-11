import { useRouter } from 'expo-router';
import { ConversationsScreen } from '@/features/messages/components/ConversationsScreen';

export default function ConversationsPage() {
  const router = useRouter();

  return (
    <ConversationsScreen
      onBack={() => router.back()}
    />
  );
}
