import React from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import { HStack } from '@/shared/components/ui/hstack';
import { Box } from '@/shared/components/ui/box';
import { Text } from '@/shared/components/ui/text';
import { VStack } from '@/shared/components/ui/vstack';
import { Pressable } from '@/shared/components/ui/pressable';
import { ArrowLeft, MessageCircle } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useColors } from '@/shared/theme';

interface ChatHeaderProps {
  title: string;
  subtitle?: string;
  onBack?: () => void;
}

export function ChatHeader({ title, subtitle, onBack }: ChatHeaderProps) {
  const router = useRouter();
  const colors = useColors();

  const handleBack = onBack ?? (() => router.back());

  return (
    <Box className="overflow-hidden">
      <LinearGradient
        colors={[colors.accent, '#0a8cd4', '#0873a8']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ paddingBottom: 20, paddingTop: 8 }}
      >
        <HStack className="items-center justify-between px-4 py-3">
          <Pressable
            onPress={handleBack}
            style={({ pressed }) => ({
              padding: 8,
              marginLeft: -8,
              borderRadius: 12,
              opacity: pressed ? 0.9 : 1,
            })}
          >
            <ArrowLeft size={24} color="rgba(255,255,255,0.95)" strokeWidth={2} />
          </Pressable>

          <Box className="flex-1 mx-3 min-w-0">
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
                <MessageCircle size={20} color="white" strokeWidth={2} />
              </Box>
              <VStack space="xs" className="flex-1 min-w-0">
                <Text size="lg" className="text-white font-bold" numberOfLines={1}>
                  {title}
                </Text>
                {subtitle ? (
                  <Text size="sm" className="text-white/80" numberOfLines={1}>
                    {subtitle}
                  </Text>
                ) : null}
              </VStack>
            </HStack>
          </Box>

          <Box style={{ width: 40 }} />
        </HStack>
      </LinearGradient>
    </Box>
  );
}
