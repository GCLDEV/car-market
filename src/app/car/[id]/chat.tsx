import { useLocalSearchParams, useRouter } from 'expo-router';
import { ChatScreen } from '@/features/messages/components/ChatScreen';

export default function ChatPage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  return (
    <ChatScreen
      carId={id}
      onBack={() => router.back()}
    />
  );
}
