import { useLocalSearchParams, useRouter } from 'expo-router';
import { ChatScreen } from '@/features/messages/components/ChatScreen';

export default function ChatPage() {
  const { id, otherUserId, otherUserName } = useLocalSearchParams<{
    id: string;
    otherUserId?: string;
    otherUserName?: string;
  }>();
  const router = useRouter();

  return (
    <ChatScreen
      carId={id}
      otherUserId={otherUserId}
      otherUserName={otherUserName}
      onBack={() => router.back()}
    />
  );
}
