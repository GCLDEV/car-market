import React from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import { HStack } from '@/shared/components/ui/hstack';
import { Box } from '@/shared/components/ui/box';
import { Text } from '@/shared/components/ui/text';
import { Pressable } from '@/shared/components/ui/pressable';
import { useRouter } from 'expo-router';
import { ArrowLeft, Bell } from 'lucide-react-native';
import { useColors } from '@/shared/theme';

interface NotificationsHeaderProps {
  title?: string;
}

export function NotificationsHeader({ title = 'Notificações' }: NotificationsHeaderProps) {
  const router = useRouter();
  const colors = useColors();

  return (
    <Box className="overflow-hidden">
      <LinearGradient
        colors={[colors.accent, '#0a8cd4', '#0873a8']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ paddingBottom: 24 }}
      >
        <HStack className="items-center justify-between px-4 py-4">
          <Pressable
            onPress={() => router.back()}
            style={({ pressed }) => ({
              padding: 8,
              marginLeft: -8,
              borderRadius: 12,
              opacity: pressed ? 0.9 : 1,
            })}
          >
            <ArrowLeft size={24} color="rgba(255,255,255,0.95)" strokeWidth={2} />
          </Pressable>

          <HStack space="sm" className="items-center">
            <Box
              style={{
                width: 40,
                height: 40,
                borderRadius: 14,
                backgroundColor: 'rgba(255,255,255,0.2)',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Bell size={20} color="white" strokeWidth={2} />
            </Box>
            <Text size="xl" className="text-white font-bold">
              {title}
            </Text>
          </HStack>

          <Box style={{ width: 40 }} />
        </HStack>
      </LinearGradient>
    </Box>
  );
}
